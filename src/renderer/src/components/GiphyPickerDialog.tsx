import { useCallback, useEffect, useRef, useState, type JSX } from 'react'
import { createPortal } from 'react-dom'
import { Check, Flame, ImageOff, Loader2, RefreshCw, Search, Sparkles, Sticker, X } from 'lucide-react'
import { getErrorMessage } from '../lib/errors'
import { GiphyWordmark, PoweredByGiphy } from './GiphyLogo'

// A JANELA DO GIPHY (2026-12-17, pedido do usuário) — buscar um GIF ou um
// sticker e usar como avatar.
//
// O visual MISTURA as duas marcas: a moldura, os botões e o roxo são do
// Prisma; o cabeçalho escuro, a faixa de cinco cores e a marca são do
// Giphy. Sem busca, mostra o que está "Em alta".
//
// A busca e o arquivo passam pelo nosso servidor (a chave da API mora lá,
// ver giphy.js). As miniaturas da grade vêm direto da CDN do Giphy.
//
// O MESMO componente no app e no site — o que muda é quem fala com o
// servidor, que entra pela prop `api`.

export type GiphyType = 'gifs' | 'stickers'

export interface GiphyItem {
  id: string
  title: string
  width: number
  height: number
  preview: string
  still: string
}

export interface GiphyApi {
  search: (params: {
    query: string
    type: GiphyType
    offset: number
  }) => Promise<{ items: GiphyItem[]; nextOffset: number; hasMore: boolean }>
  file: (type: GiphyType, id: string) => Promise<Blob>
}

interface GiphyPickerDialogProps {
  api: GiphyApi
  onClose: () => void
  // Recebe o GIF escolhido como arquivo; quem chamou faz o upload (o
  // mesmo caminho do "do computador"). `true` = deu certo, a janela fecha.
  onPick: (file: File) => Promise<boolean>
}

const SEARCH_DELAY_MS = 350

// Sugestões de busca quando a caixa está vazia — um atalho pro primeiro
// clique, no tom de quem usa o app.
const SUGGESTIONS = ['gamer', 'gato', 'anime', 'meme', 'reação', 'dança', 'pixel art', 'neon']

function GiphyPickerDialog({ api, onClose, onPick }: GiphyPickerDialogProps): JSX.Element {
  const [type, setType] = useState<GiphyType>('gifs')
  const [query, setQuery] = useState('')
  const [debounced, setDebounced] = useState('')
  const [items, setItems] = useState<GiphyItem[]>([])
  const [nextOffset, setNextOffset] = useState(0)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<GiphyItem | null>(null)
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  const gridRef = useRef<HTMLDivElement | null>(null)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  // Só a resposta da busca MAIS RECENTE vale — digitar rápido dispara
  // várias, e elas podem voltar fora de ordem.
  const requestRef = useRef(0)
  const loadingMoreRef = useRef(false)

  const debouncedRef = useRef('')
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = query.trim()
      // Voltou pro mesmo texto: a busca não roda de novo, então o
      // "carregando" que o gesto ligou desliga aqui.
      if (next === debouncedRef.current) setLoading(false)
      debouncedRef.current = next
      setDebounced(next)
    }, SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  // A primeira página de cada busca (ou do "em alta").
  useEffect(() => {
    const id = ++requestRef.current
    let cancelled = false
    void api
      .search({ query: debounced, type, offset: 0 })
      .then((page) => {
        if (cancelled || id !== requestRef.current) return
        setItems(page.items)
        setNextOffset(page.nextOffset)
        setHasMore(page.hasMore)
        setError(null)
        gridRef.current?.scrollTo({ top: 0 })
      })
      .catch((err) => {
        if (cancelled || id !== requestRef.current) return
        setItems([])
        setHasMore(false)
        setError(getErrorMessage(err, 'Não foi possível buscar no GIPHY.'))
      })
      .finally(() => {
        if (!cancelled && id === requestRef.current) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [api, debounced, type, attempt])

  const loadMore = useCallback(async () => {
    if (loadingMoreRef.current || !hasMore) return
    loadingMoreRef.current = true
    const id = requestRef.current
    try {
      const page = await api.search({ query: debounced, type, offset: nextOffset })
      if (id !== requestRef.current) return
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...page.items.filter((item) => !seen.has(item.id))]
      })
      setNextOffset(page.nextOffset)
      setHasMore(page.hasMore)
    } catch {
      // A rolagem infinita só para; o que já está na tela continua.
      if (id === requestRef.current) setHasMore(false)
    } finally {
      loadingMoreRef.current = false
    }
  }, [api, debounced, type, nextOffset, hasMore])

  // Rolagem infinita: o "sensor" no fim da grade chegando perto da vista.
  useEffect(() => {
    const sentinel = sentinelRef.current
    const root = gridRef.current
    if (!sentinel || !root || !hasMore) return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore()
      },
      { root, rootMargin: '400px 0px' }
    )
    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadMore])

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape' && !applying) onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose, applying])

  // Trocar de aba ou de busca volta pro "carregando" — no gesto, e não
  // num efeito (regra do projeto).
  function changeType(next: GiphyType): void {
    if (next === type) return
    setLoading(true)
    setSelected(null)
    setType(next)
  }

  function changeQuery(value: string): void {
    setQuery(value)
    if (value.trim() !== debounced) setLoading(true)
  }

  function retry(): void {
    setLoading(true)
    setError(null)
    setAttempt((n) => n + 1)
  }

  async function apply(item: GiphyItem | null = selected): Promise<void> {
    if (!item || applying) return
    setApplying(true)
    setApplyError(null)
    try {
      const blob = await api.file(type, item.id)
      const file = new File([blob], `giphy-${item.id}.gif`, { type: 'image/gif' })
      const ok = await onPick(file)
      if (ok) onClose()
      else setApplying(false)
    } catch (err) {
      setApplyError(getErrorMessage(err, 'Não foi possível baixar esse GIF.'))
      setApplying(false)
    }
  }

  const heading = debounced ? `Resultados para “${debounced}”` : 'Em alta agora'

  return createPortal(
    <div className="modal-backdrop giphy-backdrop" onClick={() => !applying && onClose()}>
      <div
        className="giphy-picker"
        role="dialog"
        aria-modal="true"
        aria-label="Escolher um avatar no GIPHY"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="giphy-header">
          <div className="giphy-header-top">
            <div className="giphy-header-brand">
              <GiphyWordmark size={20} />
              <span className="giphy-header-divider" />
              <div className="giphy-header-titles">
                <h2 className="giphy-header-title">Avatar animado</h2>
                <p className="giphy-header-subtitle">Escolha um GIF ou sticker para o seu perfil</p>
              </div>
            </div>
            <button
              type="button"
              className="icon-button giphy-close"
              onClick={onClose}
              disabled={applying}
              aria-label="Fechar"
            >
              <X size={16} />
            </button>
          </div>

          <div className="giphy-controls">
            <label className="giphy-search">
              <Search size={16} className="giphy-search-icon" />
              <input
                type="text"
                value={query}
                onChange={(e) => changeQuery(e.target.value)}
                placeholder={type === 'gifs' ? 'Buscar GIFs no GIPHY' : 'Buscar stickers no GIPHY'}
                aria-label="Buscar no GIPHY"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  className="giphy-search-clear"
                  onClick={() => changeQuery('')}
                  aria-label="Limpar busca"
                >
                  <X size={13} />
                </button>
              )}
            </label>

            <div className="giphy-tabs" role="tablist" aria-label="Tipo">
              <button
                type="button"
                role="tab"
                aria-selected={type === 'gifs'}
                className={`giphy-tab${type === 'gifs' ? ' giphy-tab-on' : ''}`}
                onClick={() => changeType('gifs')}
              >
                <Sparkles size={14} />
                GIFs
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={type === 'stickers'}
                className={`giphy-tab${type === 'stickers' ? ' giphy-tab-on' : ''}`}
                onClick={() => changeType('stickers')}
              >
                <Sticker size={14} />
                Stickers
              </button>
            </div>
          </div>

          {!query && (
            <div className="giphy-suggestions">
              {SUGGESTIONS.map((term) => (
                <button
                  key={term}
                  type="button"
                  className="giphy-suggestion"
                  onClick={() => changeQuery(term)}
                >
                  {term}
                </button>
              ))}
            </div>
          )}
        </header>

        <div className="giphy-body">
          <div className="giphy-results" ref={gridRef}>
            <div className="giphy-results-heading">
              {!debounced && <Flame size={14} />}
              {heading}
            </div>

            {loading ? (
              <div className={`giphy-grid giphy-grid-${type}`} aria-hidden="true">
                {Array.from({ length: 12 }, (_, i) => (
                  <span
                    key={i}
                    className="giphy-skeleton"
                    style={{ aspectRatio: `${[1, 1.4, 0.8, 1.2][i % 4]}` }}
                  />
                ))}
              </div>
            ) : error ? (
              <div className="giphy-state">
                <ImageOff size={26} />
                <p>{error}</p>
                <button type="button" className="giphy-retry" onClick={retry}>
                  <RefreshCw size={13} />
                  Tentar de novo
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="giphy-state">
                <Search size={26} />
                <p>Nada encontrado para “{debounced}”. Tente outra palavra.</p>
              </div>
            ) : (
              <>
                <div className={`giphy-grid giphy-grid-${type}`}>
                  {items.map((item) => {
                    const on = selected?.id === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        className={`giphy-item${on ? ' giphy-item-on' : ''}`}
                        style={{ aspectRatio: `${item.width} / ${item.height}` }}
                        onClick={() => {
                          setSelected(item)
                          setApplyError(null)
                        }}
                        onDoubleClick={() => {
                          setSelected(item)
                          void apply(item)
                        }}
                        aria-pressed={on}
                        aria-label={item.title || 'GIF'}
                        title={item.title}
                      >
                        <img src={item.preview} alt="" loading="lazy" decoding="async" />
                        {on && (
                          <span className="giphy-item-check">
                            <Check size={14} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
                <div ref={sentinelRef} className="giphy-sentinel">
                  {hasMore && <Loader2 size={18} className="giphy-spin" />}
                </div>
              </>
            )}
          </div>

          <aside className="giphy-side">
            <span className="giphy-side-label">Prévia do avatar</span>
            <div className={`giphy-preview${selected ? ' giphy-preview-on' : ''}`}>
              <div className="giphy-preview-ring">
                {selected ? (
                  <img src={selected.preview} alt="" className="giphy-preview-img" />
                ) : (
                  <span className="giphy-preview-empty">
                    <Sparkles size={22} />
                  </span>
                )}
              </div>
              <div className="giphy-preview-small" aria-hidden="true">
                {selected && <img src={selected.preview} alt="" />}
              </div>
            </div>
            <p className="giphy-side-title" title={selected?.title}>
              {selected ? selected.title || 'Sem título' : 'Nenhum selecionado'}
            </p>
            <p className="giphy-side-hint">
              {selected
                ? 'O centro da imagem vira o seu avatar, animado em todo o Prisma.'
                : 'Clique num GIF para ver como fica. Dois cliques já aplicam.'}
            </p>

            {applyError && <p className="giphy-side-error">{applyError}</p>}

            <button
              type="button"
              className="giphy-apply"
              onClick={() => void apply()}
              disabled={!selected || applying}
            >
              {applying ? (
                <>
                  <Loader2 size={15} className="giphy-spin" />
                  Aplicando…
                </>
              ) : (
                <>
                  <Check size={15} />
                  Usar como avatar
                </>
              )}
            </button>

            <div className="giphy-side-footer">
              <PoweredByGiphy />
            </div>
          </aside>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default GiphyPickerDialog

import { useEffect, useId, useLayoutEffect, useRef, useState, type JSX } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown, Mic, MonitorSpeaker, TriangleAlert } from 'lucide-react'
import type { MicDevice } from '../lib/voiceEngine'

// A escolha do microfone (2026-12-17). Começou como um <select> nativo
// vestido com o visual do app; virou uma LISTA PRÓPRIA no mesmo dia, a
// pedido do usuário — o menu nativo do sistema destoava do resto.
//
// O clique abre uma janelinha logo abaixo do campo (ou acima, se não
// couber), com rolagem quando há muitos dispositivos. Teclado como o de
// um <select>: setas, Home/End, Enter/Espaço escolhe, Esc fecha.
//
// É um PORTAL pro <body>: o campo vive dentro de janelas com `overflow`
// (Configurações, escolha da webcam), que cortariam a lista.
//
// O microfone é guardado pelo NOME, na conta. Se o salvo não existe nesta
// máquina (a pessoa entrou de outro PC), ele aparece na lista marcado como
// "não encontrado" — e o que abre de fato é o padrão do sistema.

interface MicDeviceSelectProps {
  devices: MicDevice[]
  value: string | null
  onChange: (deviceName: string | null) => void
  disabled?: boolean
}

interface Option {
  key: string
  value: string | null
  label: string
  hint?: string
  missing?: boolean
}

// Altura máxima da lista antes de rolar, e a folga até a borda da janela.
const MAX_LIST_HEIGHT = 260
const EDGE = 8
const GAP = 6

function MicDeviceSelect({
  devices,
  value,
  onChange,
  disabled
}: MicDeviceSelectProps): JSX.Element {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const listId = useId()

  const missing = value !== null && devices.length > 0 && !devices.some((d) => d.name === value)
  const options: Option[] = [
    {
      key: 'default',
      value: null,
      label: 'Padrão do sistema',
      hint: 'Usa o microfone padrão do sistema'
    },
    ...devices.map((device) => ({ key: device.id, value: device.name, label: device.name })),
    ...(missing && value
      ? [
          {
            key: 'missing',
            value,
            label: value,
            hint: 'Não encontrado neste computador',
            missing: true
          }
        ]
      : [])
  ]
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value)
  )
  const selected = options[selectedIndex]

  function openList(): void {
    if (disabled) return
    setActive(selectedIndex)
    setOpen(true)
  }

  function close(refocus = true): void {
    setOpen(false)
    if (refocus) triggerRef.current?.focus()
  }

  function choose(option: Option): void {
    close()
    if (option.value !== value) onChange(option.value)
  }

  // Posição: abaixo do campo, na largura dele; vira pra cima quando não
  // cabe embaixo. Escrita direto no elemento antes da pintura.
  useLayoutEffect(() => {
    if (!open) return
    const trigger = triggerRef.current
    const panel = panelRef.current
    if (!trigger || !panel) return
    const rect = trigger.getBoundingClientRect()
    const below = window.innerHeight - rect.bottom - GAP - EDGE
    const above = rect.top - GAP - EDGE
    const upward = below < Math.min(panel.scrollHeight, MAX_LIST_HEIGHT) && above > below
    const room = upward ? above : below
    panel.style.left = `${rect.left}px`
    panel.style.width = `${rect.width}px`
    panel.style.maxHeight = `${Math.min(MAX_LIST_HEIGHT, room)}px`
    if (upward) {
      panel.style.top = ''
      panel.style.bottom = `${window.innerHeight - rect.top + GAP}px`
    } else {
      panel.style.bottom = ''
      panel.style.top = `${rect.bottom + GAP}px`
    }
    panel.classList.toggle('mic-select-panel-up', upward)
    panel.style.visibility = 'visible'
    panel.focus()
  }, [open])

  // A opção ativa sempre à vista quando se anda pelo teclado.
  useEffect(() => {
    if (!open) return
    panelRef.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  // Fecha no clique fora, na rolagem de FORA da lista (o campo sairia do
  // lugar) e ao redimensionar a janela.
  useEffect(() => {
    if (!open) return
    const inside = (target: EventTarget | null): boolean =>
      target instanceof Node &&
      (panelRef.current?.contains(target) || triggerRef.current?.contains(target) || false)
    const onPointerDown = (event: PointerEvent): void => {
      if (!inside(event.target)) close(false)
    }
    const onScroll = (event: Event): void => {
      if (!inside(event.target)) close(false)
    }
    const onResize = (): void => close(false)
    document.addEventListener('pointerdown', onPointerDown, true)
    window.addEventListener('scroll', onScroll, true)
    window.addEventListener('resize', onResize)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true)
      window.removeEventListener('scroll', onScroll, true)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  function onTriggerKeyDown(event: React.KeyboardEvent): void {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
      event.preventDefault()
      openList()
    }
  }

  function onListKeyDown(event: React.KeyboardEvent): void {
    // O Esc é DESTA lista: não pode chegar na janela de trás e fechá-la.
    event.stopPropagation()
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(options.length - 1, i + 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(0, i - 1))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(options.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        choose(options[active])
        break
      case 'Escape':
        event.preventDefault()
        close()
        break
      case 'Tab':
        close(false)
        break
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={`mic-select${disabled ? ' mic-select-disabled' : ''}${open ? ' mic-select-open' : ''}`}
        disabled={disabled}
        onClick={() => (open ? close() : openList())}
        onKeyDown={onTriggerKeyDown}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-label={`Microfone: ${selected.label}`}
      >
        <span className="mic-select-icon">
          <Mic size={14} />
        </span>
        <span className={`mic-select-value${selected.missing ? ' mic-select-value-missing' : ''}`}>
          {selected.label}
        </span>
        <ChevronDown size={14} className="mic-select-chevron" />
      </button>

      {open &&
        createPortal(
          <div
            ref={panelRef}
            id={listId}
            className="mic-select-panel"
            role="listbox"
            tabIndex={-1}
            aria-label="Microfones"
            aria-activedescendant={`${listId}-${active}`}
            style={{ visibility: 'hidden' }}
            onKeyDown={onListKeyDown}
            // O clique numa opção não pode subir até a janela de trás
            // (pela árvore do React o portal ainda está dentro dela).
            onClick={(event) => event.stopPropagation()}
          >
            {options.map((option, index) => {
              const isSelected = index === selectedIndex
              return (
                <div
                  key={option.key}
                  id={`${listId}-${index}`}
                  data-index={index}
                  role="option"
                  aria-selected={isSelected}
                  className={`mic-select-option${isSelected ? ' mic-select-option-selected' : ''}${
                    index === active ? ' mic-select-option-active' : ''
                  }${option.missing ? ' mic-select-option-missing' : ''}`}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(option)}
                >
                  <span className="mic-select-option-icon">
                    {option.missing ? (
                      <TriangleAlert size={14} />
                    ) : option.value === null ? (
                      <MonitorSpeaker size={14} />
                    ) : (
                      <Mic size={14} />
                    )}
                  </span>
                  <span className="mic-select-option-text">
                    <span className="mic-select-option-label" title={option.label}>
                      {option.label}
                    </span>
                    {option.hint && <span className="mic-select-option-hint">{option.hint}</span>}
                  </span>
                  {isSelected && <Check size={15} className="mic-select-option-check" />}
                </div>
              )
            })}
          </div>,
          document.body
        )}
    </>
  )
}

export default MicDeviceSelect

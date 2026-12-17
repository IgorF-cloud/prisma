import { ipcMain } from 'electron'
import { API_BASE_URL } from './config'
import { authHeader, notifySessionExpired } from './apiToken'

// AVATAR PELO GIPHY (2026-12-17, item da 1.7)
//
// Tudo passa pelo prisma_server (ver giphy.js lá): a chave da API do Giphy
// fica só no servidor. O main só repassa — o renderer não fala com a API
// direto pelo mesmo motivo do resto do app (o token mora aqui).
//
// As MINIATURAS da grade não passam por aqui: são URLs da CDN do Giphy
// que a <img> carrega sozinha. Só o arquivo do GIF escolhido vem em
// bytes, pra virar avatar no renderer (lib/avatarGif.ts).

export interface GiphyItem {
  id: string
  title: string
  width: number
  height: number
  preview: string
  still: string
}

export interface GiphyPage {
  items: GiphyItem[]
  nextOffset: number
  hasMore: boolean
}

const TIMEOUT_MS = 15000

async function call(path: string): Promise<Response> {
  let response: Response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Authorization: authHeader() },
      signal: AbortSignal.timeout(TIMEOUT_MS)
    })
  } catch (err) {
    if (err instanceof Error && err.name === 'TimeoutError') {
      throw new Error('O servidor demorou demais para responder. Tente novamente.')
    }
    throw new Error('Não foi possível conectar ao servidor. Verifique sua conexão.')
  }
  if (response.status === 401) notifySessionExpired()
  if (!response.ok) {
    let message = 'Não foi possível falar com o Giphy agora.'
    try {
      const body = (await response.json()) as { error?: string }
      if (body.error) message = body.error
    } catch {
      // Servidor antigo (sem a rota) devolve o HTML do site: fica a
      // mensagem genérica.
    }
    throw new Error(message)
  }
  return response
}

export function setupGiphyHandlers(): void {
  // Servidor antigo não tem a rota: qualquer falha aqui = a opção some.
  ipcMain.handle('giphy:status', async (): Promise<boolean> => {
    try {
      const body = (await (await call('/giphy/status')).json()) as { enabled?: boolean }
      return body.enabled === true
    } catch {
      return false
    }
  })

  ipcMain.handle(
    'giphy:search',
    async (
      _event,
      params: { query: string; type: 'gifs' | 'stickers'; offset: number }
    ): Promise<GiphyPage> => {
      const search = new URLSearchParams({
        q: params.query,
        type: params.type,
        offset: String(params.offset)
      })
      return (await (await call(`/giphy/search?${search}`)).json()) as GiphyPage
    }
  )

  ipcMain.handle(
    'giphy:file',
    async (_event, type: 'gifs' | 'stickers', id: string): Promise<Uint8Array> => {
      const response = await call(
        `/giphy/file/${encodeURIComponent(type)}/${encodeURIComponent(id)}`
      )
      return new Uint8Array(await response.arrayBuffer())
    }
  )
}

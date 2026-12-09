import { useSyncExternalStore } from 'react'

// De ONDE cada pessoa online está conectada (2026-12-09) — userId ->
// ["windows", "web"]. Chega junto de todo pacote de salas (ver
// src/main/rooms.ts) e só serve ao ícone de plataforma da lista de
// membros e do mini perfil.
//
// Um store de módulo, e não mais um campo descendo por props: o
// `useRooms` mora na Home, e o ícone está quatro componentes abaixo
// (painel -> lista -> tile, e o mini perfil num portal). Quem escreve é
// só o `useRooms`; quem lê é o `usePresenceClients`.
export type PresenceClients = Partial<Record<number, string[]>>

const EMPTY: PresenceClients = {}
let current: PresenceClients = EMPTY
const listeners = new Set<() => void>()

export function setPresenceClients(next: PresenceClients | undefined): void {
  current = next ?? EMPTY
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function usePresenceClients(): PresenceClients {
  return useSyncExternalStore(subscribe, () => current)
}

import { usePresenceClients } from './presenceClients'

// Os nomes das plataformas de onde alguém pode estar conectado — do
// PlatformBadge (ícone + tooltip) e do mini perfil (escrito por extenso,
// 2026-12-17). Fora do componente pra o fast refresh do Vite.
export const PLATFORM_LABEL: Record<string, string> = {
  windows: 'Windows',
  web: 'Prisma Web'
}

// "Conectado pelo Windows e Prisma Web". null = offline ou sem
// informação (servidor antigo).
export function usePlatformLabel(userId: number | null | undefined): string | null {
  const clients = usePresenceClients()
  if (userId == null) return null
  const platforms = (clients[userId] ?? []).filter((p) => p in PLATFORM_LABEL)
  if (platforms.length === 0) return null
  return `Conectado pelo ${platforms.map((p) => PLATFORM_LABEL[p]).join(' e ')}`
}

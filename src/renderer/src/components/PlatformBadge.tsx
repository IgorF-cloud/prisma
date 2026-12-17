import { Globe } from 'lucide-react'
import { usePresenceClients } from '../lib/presenceClients'
import Tooltip from './Tooltip'
import { PLATFORM_LABEL } from '../lib/platformLabel'

// De ONDE a pessoa está conectada (2026-12-09) — o mesmo símbolo do
// painel de administração: a marca do Windows pro app, um globo pro
// Prisma Web. Mora na linha do "Online", no tile da lista e no mini
// perfil. Espelho do PlatformBadge do prisma_site_app.

// A marca do Windows PREENCHIDA, como no painel: os quatro painéis de
// contorno viram um borrão no tamanho em que este ícone vive.
function WindowsMark({ size }: { size: number }): React.JSX.Element {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3 6.1 10.1 5.1V11.4H3z" />
      <path d="M11.4 4.9 21 3.6V11.4H11.4z" />
      <path d="M3 12.6H10.1V18.9L3 17.9z" />
      <path d="M11.4 12.6H21V20.4L11.4 19.1z" />
    </svg>
  )
}

interface PlatformBadgeProps {
  userId: number | null | undefined
  size?: number
  // Mostra o balão "Conectado pelo ..." no hover, abrindo pra BAIXO.
  withTooltip?: boolean
}

// Nada quando a plataforma não é conhecida (offline, app anterior à 1.7,
// Android): ícone errado é pior que ícone nenhum.
function PlatformBadge({
  userId,
  size = 11,
  withTooltip = false
}: PlatformBadgeProps): React.JSX.Element | null {
  const clients = usePresenceClients()
  if (userId == null) return null
  const platforms = (clients[userId] ?? []).filter((p) => p in PLATFORM_LABEL)
  if (platforms.length === 0) return null

  // O balão é o Tooltip do app, e não o `title` nativo do Windows, e só
  // no mini perfil: no tile ele competia com o hover do próprio tile
  // (pedidos do usuário, 2026-12-09).
  const label = `Conectado pelo ${platforms.map((p) => PLATFORM_LABEL[p]).join(' e ')}`
  const icons = platforms.map((p) => (
    <span key={p} className={`platform-badge-icon platform-badge-${p}`}>
      {/* O globo é de traço e ocupa o quadro inteiro: no mesmo tamanho da
          marca do Windows ele parece maior. */}
      {p === 'windows' ? (
        <WindowsMark size={size} />
      ) : (
        <Globe size={size - 1.5} strokeWidth={2.2} />
      )}
    </span>
  ))

  return (
    <span className="platform-badge" aria-label={label}>
      {withTooltip ? (
        <Tooltip label={label} placement="bottom">
          {icons}
        </Tooltip>
      ) : (
        icons
      )}
    </span>
  )
}

export default PlatformBadge

import { useEffect, useRef, useState } from 'react'
import { Mic, MicOff, Square, Video } from 'lucide-react'
import { WebcamStatus } from '../lib/useWebcamTransmission'
import LiveTimer from './LiveTimer'
import MarqueeText from './MarqueeText'
import Tooltip from './Tooltip'

interface WebcamLiveCardProps {
  status: WebcamStatus
  deviceName: string | null
  startedAt: number | null
  attachVideo: (element: HTMLVideoElement | null) => void
  onStop: () => void
  // O microfone da live (2026-12-17). Ausente = webcam só com vídeo.
  mic?: WebcamMicControls | null
}

export interface WebcamMicControls {
  muted: boolean
  onToggleMute: () => void
  getLevel: () => number
}

// O botão de mudo do microfone. Aberto, ele "respira" com a voz: um anel
// verde que cresce com o nível — a pessoa vê que está sendo ouvida sem
// precisar de um medidor no rodapé. O nível é lido por quadro e vai
// direto pra uma variável CSS (sem passar pelo estado do React).
function MicMuteButton({ mic }: { mic: WebcamMicControls }): React.JSX.Element {
  const ref = useRef<HTMLButtonElement | null>(null)
  const { muted, getLevel } = mic

  useEffect(() => {
    const button = ref.current
    if (!button) return
    if (muted) {
      button.style.setProperty('--mic-level', '0')
      return
    }
    let frame = 0
    let shown = 0
    function paint(): void {
      const level = getLevel()
      shown = level > shown ? level : Math.max(level, shown - 0.04)
      button?.style.setProperty('--mic-level', shown.toFixed(3))
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [muted, getLevel])

  return (
    <Tooltip label={muted ? 'Ativar microfone' : 'Silenciar microfone'} placement="top-end">
      <button
        ref={ref}
        type="button"
        className={`ml-tile-icon-button ml-tile-mic${muted ? ' ml-tile-mic-muted' : ''}`}
        onClick={mic.onToggleMute}
        aria-label={muted ? 'Ativar o microfone' : 'Silenciar o microfone'}
        aria-pressed={muted}
      >
        {muted ? <MicOff size={13} /> : <Mic size={13} />}
      </button>
    </Tooltip>
  )
}

// O TILE DO VÍDEO no rodapé da minha live (etapa 4; redesenhado em
// 2026-10-21/22 junto com o da tela): numa linha só — a MINIATURA ao vivo
// da câmera no lugar do ícone, "VÍDEO · tempo no ar" pequeno em cima, o
// nome da câmera em destaque embaixo, e o parar (botão de ícone) no fim.
//
// A miniatura vem do plano B da etapa 0 — o participante oculto
// `<host>-cam-preview` (ver useHostPreview), porque a câmera não abre em
// dois programas ao mesmo tempo. Espelhada, como a prévia da janela.
function WebcamLiveCard({
  status,
  deviceName,
  startedAt,
  attachVideo,
  onStop,
  mic = null
}: WebcamLiveCardProps): React.JSX.Element {
  const [hasVideo, setHasVideo] = useState(false)

  if (status === 'stopping') {
    return (
      <div className="ml-tile ml-tile-cam ml-tile-stopping">
        <span className="live-status-stopping-spinner" />
        <span className="live-tile-stopping-label">Parando vídeo...</span>
      </div>
    )
  }

  return (
    <div className="ml-tile ml-tile-cam">
      <div className={`ml-tile-thumb${hasVideo ? '' : ' ml-tile-thumb-waiting'}`}>
        {/* muted: o autoplay do Chromium só é garantido com o vídeo mudo —
            e a própria voz não pode voltar pro host. */}
        <video
          ref={attachVideo}
          autoPlay
          muted
          playsInline
          onLoadedData={() => setHasVideo(true)}
        />
        {!hasVideo && <Video size={16} />}
      </div>
      <div className="ml-tile-text">
        <span className="ml-tile-kind">
          Vídeo
          <span
            className={`ml-tile-dot${status === 'live' ? '' : ' ml-tile-dot-connecting'}`}
            aria-hidden="true"
          />
          <LiveTimer startedAt={startedAt} className="ml-tile-timer" />
        </span>
        <div className="ml-tile-subtitle-box">
          <MarqueeText text={deviceName ?? 'Webcam'} className="ml-tile-subtitle" />
        </div>
      </div>

      <div className="ml-tile-actions">
        {mic && <MicMuteButton mic={mic} />}
        <Tooltip label="Parar Transmissão" placement="top-end">
          <button
            type="button"
            className="ml-tile-icon-button ml-tile-stop"
            onClick={onStop}
            aria-label="Parar a transmissão do vídeo"
          >
            <Square size={12} fill="currentColor" />
          </button>
        </Tooltip>
      </div>
    </div>
  )
}

export default WebcamLiveCard

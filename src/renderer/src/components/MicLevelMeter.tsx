import { useEffect, useRef, type JSX } from 'react'

// O MEDIDOR DE NÍVEL DO MICROFONE (2026-12-17). Uma fileira de segmentos
// que acendem com a voz — verde, depois âmbar, e vermelho no topo (é o
// "está alto demais, vai distorcer").
//
// O nível é LIDO a cada quadro (`getLevel`), e os segmentos são pintados
// direto no DOM: passar 60 valores por segundo pelo estado do React
// renderizaria a janela inteira à toa. O pico desce devagar, como em
// qualquer medidor de áudio — sem isso ele pisca e não dá pra ler.

interface MicLevelMeterProps {
  getLevel: () => number
  active: boolean
  // Mudo: os segmentos acendem apagados (a pessoa ainda vê que fala, e
  // vê que não está indo).
  muted?: boolean
  segments?: number
  compact?: boolean
}

function MicLevelMeter({
  getLevel,
  active,
  muted = false,
  segments = 24,
  compact = false
}: MicLevelMeterProps): JSX.Element {
  const rootRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const cells = Array.from(root.children) as HTMLElement[]
    if (!active) {
      cells.forEach((cell) => cell.classList.remove('mic-meter-on'))
      return
    }
    let frame = 0
    let shown = 0
    function paint(): void {
      const level = getLevel()
      // Sobe na hora, desce devagar.
      shown = level > shown ? level : Math.max(level, shown - 0.025)
      const lit = Math.round(shown * cells.length)
      for (let i = 0; i < cells.length; i++) cells[i].classList.toggle('mic-meter-on', i < lit)
      frame = requestAnimationFrame(paint)
    }
    frame = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(frame)
  }, [active, getLevel])

  return (
    <div
      ref={rootRef}
      className={`mic-meter${muted ? ' mic-meter-muted' : ''}${compact ? ' mic-meter-compact' : ''}`}
      aria-hidden="true"
    >
      {Array.from({ length: segments }, (_, i) => {
        const at = i / segments
        const tone = at >= 0.86 ? 'hot' : at >= 0.66 ? 'warm' : 'ok'
        return <span key={i} className={`mic-meter-cell mic-meter-${tone}`} />
      })}
    </div>
  )
}

export default MicLevelMeter

import type { JSX } from 'react'
import giphyLogo from '../assets/giphy-logo-1.svg'

// A MARCA DO GIPHY (2026-12-17) — o símbolo (o arquivo oficial, em
// assets/giphy-logo-1.svg) e o nome ao lado dele.
//
// As cores são as da marca deles. Pra liberar a chave de PRODUÇÃO, o Giphy
// pede a atribuição "Powered by GIPHY" visível na busca — é o que o rodapé
// da janela mostra.

export const GIPHY_COLORS = ['#00ff99', '#00ccff', '#9933ff', '#ff6666', '#fff35c'] as const

// O símbolo OFICIAL (2026-12-17): o arquivo do kit de marca que o
// usuário colocou em assets/ — substituiu o desenho em SVG feito aqui.
// Pequeno, o Vite embute ele no bundle (data URL), o que funciona também
// no app empacotado, em file://.
export function GiphyMark({ size = 18 }: { size?: number }): JSX.Element {
  return (
    <img
      src={giphyLogo}
      width={(size * 16.32) / 20}
      height={size}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="giphy-mark"
    />
  )
}

export function GiphyWordmark({ size = 18 }: { size?: number }): JSX.Element {
  return (
    <span className="giphy-wordmark" style={{ fontSize: size }}>
      <GiphyMark size={size * 1.05} />
      <span className="giphy-wordmark-text">GIPHY</span>
    </span>
  )
}

export function PoweredByGiphy(): JSX.Element {
  return (
    <span className="giphy-powered">
      <span className="giphy-powered-label">Powered by</span>
      <GiphyWordmark size={13} />
    </span>
  )
}

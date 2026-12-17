import { Clock, Play, X } from 'lucide-react'
import { feedStartedAt, RoomFeed, RoomInfo, roomSources } from '../lib/useRooms'
import NowPlayingArt, { CamArt } from './NowPlayingArt'
import MarqueeText from './MarqueeText'
import LiveTimer from './LiveTimer'

interface RoomFeedCardsProps {
  room: RoomInfo
  // Se EU já estou recebendo o feed desta sala.
  isWatching: boolean
  // As transmissões que fechei sem sair da sala.
  hiddenFeeds: Partial<Record<RoomFeed, boolean>>
  onWatchFeed: (feed: RoomFeed) => void
  onLeaveFeed: (feed: RoomFeed) => void
}

// UM CARTÃO POR TRANSMISSÃO da sala (2026-10-20), com a arte, o nome, o
// tempo no ar e o próprio Assistir/Sair. Saiu da ficha da sala
// (RoomDetailsSidebar) em 2026-12-17 pra o mini perfil mostrar a live da
// pessoa com os mesmos cartões.
function RoomFeedCards({
  room,
  isWatching,
  hiddenFeeds,
  onWatchFeed,
  onLeaveFeed
}: RoomFeedCardsProps): React.JSX.Element {
  const sources = roomSources(room)
  // Uma sala sem nenhuma das duas é estado de passagem (o host trocando
  // de fonte) — mostra a tela, como antes da webcam existir.
  const activeFeeds = (['screen', 'cam'] as RoomFeed[]).filter((feed) => sources[feed])
  const feeds: RoomFeed[] = activeFeeds.length > 0 ? activeFeeds : ['screen']

  return (
    <div className="room-feeds">
      {feeds.map((feed) => {
        const isCam = feed === 'cam'
        // Assistindo ESTA transmissão: na sala e sem ter fechado o tile
        // dela. A tela no mini player conta como assistindo.
        const watching = isWatching && hiddenFeeds[feed] !== true
        const kind = isCam
          ? 'Webcam'
          : room.game
            ? `Tela · ${room.game.kind === 'game' ? 'Jogando' : 'Transmitindo'}`
            : 'Tela'
        const name = isCam
          ? `Câmera de ${room.hostName ?? '???'}`
          : (room.game?.name ?? 'Tela compartilhada')
        // Tela sem jogo detectado ainda: o desenho de monitor, o mesmo
        // que a arte usa quando não acha capa.
        const screenInfo = room.game ?? { kind: 'screen' as const, name }
        return (
          // DUAS FAIXAS (2026-10-23, pedido do usuário): em cima a arte e
          // as duas linhas — o que é e o nome — indo até o fim do cartão;
          // embaixo o tempo DESTA transmissão e o botão. O botão saiu da
          // ponta da linha porque espremia o nome.
          <section
            key={feed}
            className={`room-feed room-feed-${feed}${watching ? ' room-feed-watching' : ''}`}
          >
            <div className="room-feed-head">
              {isCam ? <CamArt /> : <NowPlayingArt info={screenInfo} />}
              <div className="room-feed-text">
                <span className="room-feed-kind">
                  <span className="room-feed-live" aria-hidden="true" />
                  {kind}
                </span>
                {/* O mesmo vai-e-vem do nome no rodapé da MINHA live
                    (pedido do usuário) — só anda quando não cabe. */}
                <MarqueeText text={name} className="room-feed-name" />
              </div>
            </div>

            <div className="room-feed-foot">
              {/* O timer é por TRANSMISSÃO (saiu do cabeçalho da sala): a
                  webcam ligada no meio da live tem o próprio tempo. */}
              <span className="room-feed-timer">
                <Clock size={12} />
                <LiveTimer startedAt={feedStartedAt(room, feed)} />
              </span>

              {/* Já assistindo: só a SAÍDA, na ponta direita (2026-10-23,
                  pedido do usuário — o "Assistindo" saiu; o cartão aceso
                  em verde já diz isso). Apagada, e em vermelho no hover,
                  como as ações destrutivas do resto do app. */}
              {watching ? (
                <button
                  type="button"
                  className="room-feed-leave"
                  onClick={() => onLeaveFeed(feed)}
                  aria-label={isCam ? 'Parar de assistir a webcam' : 'Parar de assistir a tela'}
                >
                  <X size={13} />
                  Sair
                </button>
              ) : (
                <button
                  type="button"
                  className="room-feed-watch"
                  onClick={() => onWatchFeed(feed)}
                  aria-label={isCam ? 'Assistir a webcam' : 'Assistir a tela'}
                >
                  <Play size={12} fill="currentColor" />
                  Assistir
                </button>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export default RoomFeedCards

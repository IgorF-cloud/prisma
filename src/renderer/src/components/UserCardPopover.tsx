import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  CalendarDays,
  Check,
  ChevronRight,
  CircleDot,
  Clock,
  HeartHandshake,
  Pin,
  PinOff,
  UserMinus,
  UserPlus,
  X
} from 'lucide-react'
import { AvatarRef, customAvatarUrl } from '../lib/avatar'
import { friendActions, FriendsContextValue, useFriendsContext } from '../lib/friendActions'
import { usePlatformLabel } from '../lib/platformLabel'
import { FriendRelation } from '../lib/useFriends'
import UserAvatar from './UserAvatar'
import PlatformBadge from './PlatformBadge'
import RoomFeedCards from './RoomFeedCards'

export type UserCardStatus = 'online' | 'busy' | 'offline'

export interface UserCardTarget {
  name: string
  avatar: AvatarRef | null | undefined
  status: UserCardStatus
  // Retângulo do tile que foi clicado. Ancorava o card ao lado do tile
  // até 2026-12-17; desde que o perfil virou uma JANELA centralizada, não
  // é mais usado — fica pra não mexer nos quatro lugares que abrem o
  // perfil.
  rect: DOMRect
}

interface UserCardPopoverProps {
  target: UserCardTarget
  apiBaseUrl: string
  // Do tempo do card ancorado (ver `rect` acima) — ignorado.
  align?: 'top' | 'center'
  onClose: () => void
}

const STATUS_LABEL: Record<UserCardStatus, string> = {
  online: 'Online',
  busy: 'Ocupado',
  offline: 'Offline'
}

// O PERFIL de outra pessoa (2026-09-13 como card; redesenhado em
// 2026-10-21; virou JANELA em 2026-12-17, a pedido do usuário). Abre ao
// clicar em qualquer lugar de alguém — nas listas de amigos e membros, na
// de quem assiste uma sala, na da minha live.
//
// É a janela do Meu Perfil (ProfileWindow.tsx) vista de fora: o mesmo
// backdrop, a mesma capa com a foto borrada, o avatar do MESMO tamanho
// com o nome ao lado, e as seções no formato das linhas de lá. Usa as
// classes `profile-window-*` e `profile-field-*` direto, pra as duas
// nunca divergirem.
//
//   - abaixo da identidade, a barra de AÇÕES: amizade (adicionar,
//     cancelar o pedido, aceitar/recusar, remover com confirmação) e
//     fixar no topo — botões com texto, não só ícones;
//   - com a pessoa AO VIVO, os cartões de transmissão da ficha da sala
//     (RoomFeedCards), com Assistir/Sair, e um atalho pra ficha;
//   - "Sobre": status (com de onde está conectada), a amizade e "Membro
//     desde".
//
// As ações e a live vêm do contexto da Home (FriendsContext), porque o
// perfil abre de vários lugares e só conhece o NOME. Sem contexto — ou no
// meu próprio perfil —, mostra só a identidade, o status e a data.
//
// Um PORTAL pro <body>: as listas vivem em painéis com `overflow` e
// `transform`, que prenderiam um `position: fixed`.
function UserCardPopover({ target, apiBaseUrl, onClose }: UserCardPopoverProps): React.JSX.Element {
  const ctx = useFriendsContext()

  // Esc fecha. No documento, e não no painel: o foco pode estar em
  // qualquer lugar.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  const id = ctx?.idByName(target.name) ?? null
  const isSelf = id !== null && id === ctx?.selfId
  const other = ctx && id !== null && !isSelf ? { ctx, id } : null
  const live = ctx && !isSelf ? ctx.roomOfHost(target.name) : null
  const photo = target.avatar?.type === 'custom' ? customAvatarUrl(apiBaseUrl, target.avatar) : null
  const memberSince = id !== null ? (ctx?.memberSinceOf(id) ?? null) : null
  const platform = usePlatformLabel(target.status === 'offline' ? null : id)
  const relation = other ? other.ctx.friends.relationOf(other.id) : null

  // O clique não pode SUBIR: pela árvore do React o portal continua
  // dentro do tile que abriu o perfil, e o clique chegaria nele (o fundo
  // fecharia e o tile reabriria na mesma hora).
  const stop = (event: React.SyntheticEvent): void => event.stopPropagation()

  return createPortal(
    <div
      className="modal-backdrop profile-window-backdrop"
      onClick={(event) => {
        event.stopPropagation()
        onClose()
      }}
      onContextMenu={stop}
    >
      <div
        className="profile-window user-profile-window"
        role="dialog"
        aria-modal="true"
        aria-label={`Perfil de ${target.name}`}
        onClick={stop}
      >
        <div className="profile-window-cover">
          {photo && <img className="profile-window-cover-photo" src={photo} alt="" />}
          <span className="profile-window-cover-title">{isSelf ? 'Seu perfil' : 'Perfil'}</span>
          <button
            type="button"
            className="profile-window-close"
            onClick={onClose}
            aria-label="Fechar perfil"
          >
            <X size={16} />
          </button>
        </div>

        <div className="profile-window-identity">
          {/* O avatar do Meu Perfil, no mesmo tamanho — sem o "Editar". */}
          <span className="profile-window-avatar user-profile-avatar">
            <UserAvatar avatar={target.avatar} apiBaseUrl={apiBaseUrl} size={48} />
          </span>
          <span className={`user-status-dot profile-window-status user-status-${target.status}`} />

          <div className="profile-window-identity-text">
            <h2 className="profile-window-name" title={target.name}>
              {target.name}
            </h2>
            <span className="user-profile-meta">
              <span className={`user-card-presence user-card-presence-${target.status}`}>
                {STATUS_LABEL[target.status]}
                {target.status !== 'offline' && <PlatformBadge userId={id} size={12} withTooltip />}
              </span>
              {live && (
                <span className="user-profile-live-chip">
                  <span className="user-profile-live-dot" aria-hidden="true" />
                  Ao vivo
                </span>
              )}
              {relation && <RelationChip relation={relation} />}
            </span>
          </div>
        </div>

        {other && relation && (
          <UserProfileActions
            ctx={other.ctx}
            id={other.id}
            name={target.name}
            relation={relation}
          />
        )}

        <div className="profile-window-body">
          {live && ctx && (
            <section className="profile-window-section user-profile-live">
              <h3 className="profile-window-section-title user-profile-live-title">
                <span className="user-profile-live-dot" aria-hidden="true" />
                Ao vivo agora
                <span className="user-profile-live-viewers">
                  {live.viewers === 1 ? '1 assistindo' : `${live.viewers} assistindo`}
                </span>
              </h3>
              <RoomFeedCards
                room={live.room}
                isWatching={live.watching}
                hiddenFeeds={live.hiddenFeeds}
                // Assistir FECHA o perfil: a live abre na grade, atrás
                // dele, e é ela que a pessoa quer ver.
                onWatchFeed={(feed) => {
                  ctx.watchFeed(live.code, feed)
                  onClose()
                }}
                onLeaveFeed={(feed) => ctx.leaveFeed(live.code, feed)}
              />
              <button
                type="button"
                className="user-profile-room-link"
                onClick={() => {
                  ctx.openRoom(live.code)
                  onClose()
                }}
              >
                <span>
                  Abrir a sala de <strong>{target.name}</strong>
                </span>
                <span className="user-profile-room-link-hint">
                  Chat e quem está assistindo
                  <ChevronRight size={14} />
                </span>
              </button>
            </section>
          )}

          <section className="profile-window-section">
            <h3 className="profile-window-section-title">Sobre</h3>

            <div className="profile-field">
              <span className={`profile-field-icon user-profile-status-icon-${target.status}`}>
                <CircleDot size={16} />
              </span>
              <span className="profile-field-text">
                <span className="profile-field-label">Status</span>
                <span className="profile-field-value">{STATUS_LABEL[target.status]}</span>
                <span className="profile-field-hint">
                  {target.status === 'offline'
                    ? 'Fora do Prisma agora'
                    : (platform ?? 'Conectado ao Prisma')}
                </span>
              </span>
            </div>

            {relation && (
              <div className="profile-field">
                <span className="profile-field-icon">
                  <HeartHandshake size={16} />
                </span>
                <span className="profile-field-text">
                  <span className="profile-field-label">Amizade</span>
                  <span className="profile-field-value">{RELATION_TEXT[relation].value}</span>
                  <span className="profile-field-hint">{RELATION_TEXT[relation].hint}</span>
                </span>
              </div>
            )}

            {memberSince && (
              <div className="profile-field">
                <span className="profile-field-icon">
                  <CalendarDays size={16} />
                </span>
                <span className="profile-field-text">
                  <span className="profile-field-label">Membro desde</span>
                  <span className="profile-field-value">{formatMemberSince(memberSince)}</span>
                  <span className="profile-field-hint">{memberSinceAgo(memberSince)}</span>
                </span>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>,
    document.body
  )
}

// O texto da linha "Amizade", por relação.
const RELATION_TEXT: Record<FriendRelation, { value: string; hint: string }> = {
  friend: { value: 'Vocês são amigos', hint: 'As lives privadas ficam abertas entre vocês' },
  outgoing: { value: 'Pedido enviado', hint: 'Esperando a resposta' },
  incoming: { value: 'Quer ser seu amigo', hint: 'Responda pelos botões acima' },
  none: { value: 'Ainda não são amigos', hint: 'Use "Adicionar amigo" acima' }
}

function formatMemberSince(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })
}

// "Há 3 meses" — a conta grossa basta: é um detalhe de perfil, não um
// relógio.
function memberSinceAgo(iso: string): string {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000)
  if (!Number.isFinite(days) || days < 1) return 'Chegou hoje'
  if (days === 1) return 'Há 1 dia'
  if (days < 30) return `Há ${days} dias`
  const months = Math.floor(days / 30.44)
  if (months < 12) return months === 1 ? 'Há 1 mês' : `Há ${months} meses`
  const years = Math.floor(months / 12)
  return years === 1 ? 'Há 1 ano' : `Há ${years} anos`
}

// A relação comigo, ao lado do status — um chip pequeno.
function RelationChip({ relation }: { relation: FriendRelation }): React.JSX.Element | null {
  switch (relation) {
    case 'friend':
      return <span className="user-card-chip user-card-chip-friend">Amigo</span>
    case 'outgoing':
      return <span className="user-card-chip">Pedido enviado</span>
    case 'incoming':
      return <span className="user-card-chip user-card-chip-incoming">Quer ser seu amigo</span>
    default:
      return null
  }
}

// Quanto tempo o "Confirmar remoção" fica armado antes de voltar sozinho.
const CONFIRM_MS = 4000

// A barra de AÇÕES (2026-12-17, pedido do usuário: "mais elaborados"):
// botões com ícone e texto, cada estado da amizade com a sua cara.
//
//   - ninguém: "Adicionar amigo", no degradê do app;
//   - pedido enviado: âmbar, e no hover avisa que o clique cancela;
//   - pedido recebido: "Aceitar" verde e "Recusar";
//   - amigos: o selo "Amigos" e um "Remover" discreto, que pede uma
//     confirmação (o clique arma, o segundo remove) — desfazer amizade
//     sem querer era fácil demais no ícone de antes;
//   - fixar no topo: só pra amigo (ou pra quem já está fixado), aceso
//     quando fixado.
function UserProfileActions({
  ctx,
  id,
  name,
  relation
}: {
  ctx: FriendsContextValue
  id: number
  name: string
  relation: FriendRelation
}): React.JSX.Element {
  const [busy, setBusy] = useState(false)
  const [confirmRemove, setConfirmRemove] = useState(false)
  const { friends, notify } = ctx
  const target = { id, name }
  const isPinned = ctx.pinned.has(id)
  const canPin = relation === 'friend' || isPinned

  // Armado e esquecido: volta ao normal sozinho.
  useEffect(() => {
    if (!confirmRemove) return
    const timer = setTimeout(() => setConfirmRemove(false), CONFIRM_MS)
    return () => clearTimeout(timer)
  }, [confirmRemove])

  const run = async (action: () => Promise<void>): Promise<void> => {
    setBusy(true)
    await action()
    setBusy(false)
    setConfirmRemove(false)
  }

  const togglePin = (): void =>
    void ctx
      .togglePin(id, !isPinned)
      .catch(() =>
        notify(
          isPinned ? `Não foi possível desfixar ${name}` : `Não foi possível fixar ${name}`,
          true
        )
      )

  return (
    <div className="user-profile-actions">
      {relation === 'none' && (
        <button
          type="button"
          className="user-profile-btn user-profile-btn-primary"
          disabled={busy}
          onClick={() => run(() => friendActions.request(friends, target, notify))}
        >
          <UserPlus size={15} />
          Adicionar amigo
        </button>
      )}

      {relation === 'outgoing' && (
        <button
          type="button"
          className="user-profile-btn user-profile-btn-pending"
          disabled={busy}
          onClick={() => run(() => friendActions.cancel(friends, target, notify))}
          aria-label={`Cancelar o pedido de amizade para ${name}`}
        >
          <Clock size={15} />
          <span className="user-profile-btn-idle">Pedido enviado</span>
          <span className="user-profile-btn-hover">Cancelar pedido</span>
        </button>
      )}

      {relation === 'incoming' && (
        <>
          <button
            type="button"
            className="user-profile-btn user-profile-btn-success"
            disabled={busy}
            onClick={() => run(() => friendActions.accept(friends, target, notify))}
          >
            <Check size={15} />
            Aceitar pedido
          </button>
          <button
            type="button"
            className="user-profile-btn user-profile-btn-ghost"
            disabled={busy}
            onClick={() => run(() => friendActions.decline(friends, target, notify))}
          >
            <X size={15} />
            Recusar
          </button>
        </>
      )}

      {relation === 'friend' && (
        <>
          <span className="user-profile-btn user-profile-btn-friend" role="status">
            <HeartHandshake size={15} />
            Amigos
          </span>
          <button
            type="button"
            className={`user-profile-btn ${
              confirmRemove ? 'user-profile-btn-danger' : 'user-profile-btn-ghost-danger'
            }`}
            disabled={busy}
            onClick={() =>
              confirmRemove
                ? run(() => friendActions.unfriend(friends, target, notify))
                : setConfirmRemove(true)
            }
            aria-label={
              confirmRemove
                ? `Confirmar: desfazer a amizade com ${name}`
                : `Remover ${name} dos amigos`
            }
          >
            <UserMinus size={15} />
            {confirmRemove ? 'Confirmar remoção' : 'Remover'}
          </button>
        </>
      )}

      {canPin && (
        <button
          type="button"
          className={`user-profile-btn user-profile-btn-pin${isPinned ? ' user-profile-btn-pin-on' : ''}`}
          aria-pressed={isPinned}
          onClick={togglePin}
        >
          {isPinned ? <PinOff size={15} /> : <Pin size={15} />}
          {isPinned ? 'Fixado no topo' : 'Fixar no topo'}
        </button>
      )}
    </div>
  )
}

export default UserCardPopover

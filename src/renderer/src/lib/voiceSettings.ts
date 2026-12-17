import { AuthUser, VoiceSettings, voiceOf } from './authUser'
import { getErrorMessage } from './errors'

// Grava as configurações de voz NA CONTA (2026-12-17, pedido do usuário:
// valem no app e no site, em qualquer máquina). Otimista, como o resto
// das Configurações: a tela muda na hora e o PUT vai em seguida; se
// falhar, volta e devolve a mensagem.
//
// Manda sempre as TRÊS (o servidor grava o objeto inteiro).
export async function saveVoiceSettings(
  user: AuthUser,
  patch: Partial<VoiceSettings>,
  onUserUpdate: (user: AuthUser) => void
): Promise<string | null> {
  const previous = voiceOf(user)
  const next: VoiceSettings = { ...previous, ...patch }
  onUserUpdate({ ...user, voice: next })
  try {
    const updated = await window.api.auth.updateVoice(user.id, next)
    onUserUpdate(updated)
    return null
  } catch (err) {
    onUserUpdate({ ...user, voice: previous })
    return getErrorMessage(err, 'Não foi possível salvar as configurações de voz.')
  }
}

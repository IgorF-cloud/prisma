import { useEffect, useRef, useState, type JSX } from 'react'
import { AudioLines, Ear, Headphones, Mic, Square, Volume2, Waves } from 'lucide-react'
import { AuthUser, VoiceSettings, voiceOf } from '../lib/authUser'
import { saveVoiceSettings } from '../lib/voiceSettings'
import { useVoicePreview } from '../lib/useVoicePreview'
import type { MicDevice } from '../lib/voiceEngine'
import MicDeviceSelect from './MicDeviceSelect'
import MicLevelMeter from './MicLevelMeter'

// A SEÇÃO DE VOZ das Configurações (2026-12-17, pedido do usuário).
//
// O microfone da live de webcam: qual dispositivo, a supressão de ruído e
// o volume de captação (50% = o volume original). Fica NA CONTA — vale no
// app e no site, em qualquer máquina (ver PUT /users/:id/voice).
//
// O microfone NÃO abre só por abrir as Configurações (a luz de "microfone
// em uso" do Windows acenderia à toa). Ele abre no "Testar microfone",
// que mostra o medidor e pode tocar a própria voz — já com o ruído e o
// volume escolhidos, porque é a MESMA cadeia que vai pro ar.

export type VoiceSaveState = 'saving' | 'saved' | { error: string }

interface VoiceSettingsSectionProps {
  user: AuthUser
  onUserUpdate: (user: AuthUser) => void
  onSaveState: (state: VoiceSaveState) => void
}

// O volume é gravado quando a pessoa PARA de arrastar — sem isso cada
// pixel do controle seria um PUT.
const VOLUME_SAVE_DELAY_MS = 450

function VoiceSettingsSection({
  user,
  onUserUpdate,
  onSaveState
}: VoiceSettingsSectionProps): JSX.Element {
  const saved = voiceOf(user)
  const [volume, setVolume] = useState(saved.inputVolume)
  const [testing, setTesting] = useState(false)
  const [listening, setListening] = useState(false)
  const [passiveDevices, setPassiveDevices] = useState<MicDevice[]>([])
  const volumeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // O `user` mais recente, pro salvamento atrasado do volume não gravar
  // por cima de uma mudança feita nesse meio tempo.
  const userRef = useRef(user)
  useEffect(() => {
    userRef.current = user
  })

  const input: VoiceSettings = { ...saved, inputVolume: volume }
  const preview = useVoicePreview(testing, input)

  // A lista sem abrir o microfone: tem nomes se a página já teve acesso.
  // Testando, vale a da prévia (que sempre tem).
  useEffect(() => {
    let cancelled = false
    // Import dinâmico: o motor (RNNoise incluso) só carrega aqui.
    void import('../lib/voiceEngine')
      .then(({ enumerateMics }) => enumerateMics())
      .then((list) => {
        if (!cancelled && list.length > 0 && list.every((d) => d.name)) {
          setPassiveDevices(list)
        }
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [])
  const devices = preview.devices.length > 0 ? preview.devices : passiveDevices

  useEffect(
    () => () => {
      if (volumeTimer.current) clearTimeout(volumeTimer.current)
    },
    []
  )

  async function save(patch: Partial<VoiceSettings>): Promise<void> {
    onSaveState('saving')
    const error = await saveVoiceSettings(userRef.current, patch, onUserUpdate)
    onSaveState(error ? { error } : 'saved')
  }

  function changeVolume(value: number): void {
    setVolume(value)
    if (volumeTimer.current) clearTimeout(volumeTimer.current)
    volumeTimer.current = setTimeout(() => void save({ inputVolume: value }), VOLUME_SAVE_DELAY_MS)
  }

  function toggleTest(): void {
    if (testing) {
      setListening(false)
      preview.setMonitor(false)
    }
    setTesting(!testing)
  }

  function toggleListening(): void {
    preview.setMonitor(!listening)
    setListening(!listening)
  }

  return (
    <section className="settings-section">
      <h3 className="settings-section-label">Voz</h3>

      <div className="settings-row">
        <div className="settings-row-head">
          <span className="settings-row-icon">
            <Mic size={18} />
          </span>
          <div className="settings-row-text">
            <span className="settings-row-title">Microfone</span>
            <span className="settings-row-description">
              Usado quando você liga o microfone na live de webcam. Fica salvo na sua conta e vale
              no app e no site.
            </span>
          </div>
        </div>
        <MicDeviceSelect
          devices={devices}
          value={saved.deviceName}
          onChange={(deviceName) => void save({ deviceName })}
        />
        {testing && preview.fellBack && (
          <p className="voice-settings-note">
            Esse microfone não está nesta máquina — o teste está usando o padrão do sistema.
          </p>
        )}
      </div>

      <div className="settings-row">
        <div className="settings-row-head">
          <span className="settings-row-icon">
            <AudioLines size={18} />
          </span>
          <div className="settings-row-text">
            <span className="settings-row-title">Supressão de ruído</span>
            <span className="settings-row-description">
              Remove ruídos como ventiladores, teclados e sons de fundo, deixando apenas a sua voz.
            </span>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={saved.noiseSuppression}
            aria-label="Supressão de ruído"
            className={`settings-switch${saved.noiseSuppression ? ' settings-switch-on' : ''}`}
            onClick={() => void save({ noiseSuppression: !saved.noiseSuppression })}
          >
            <span className="settings-switch-thumb" />
          </button>
        </div>
      </div>

      <div className="settings-row">
        <div className="settings-row-head">
          <span className="settings-row-icon">
            <Volume2 size={18} />
          </span>
          <div className="settings-row-text">
            <span className="settings-row-title">Volume de captação</span>
            <span className="settings-row-description">
              50% é o volume original do microfone. Acima disso a voz é amplificada.
            </span>
          </div>
          <span className="voice-volume-value">{volume}%</span>
        </div>

        <div className="voice-volume">
          <input
            type="range"
            min={0}
            max={100}
            step={1}
            value={volume}
            onChange={(e) => changeVolume(Number(e.target.value))}
            className="voice-volume-slider"
            style={{ '--voice-volume': `${volume}%` } as React.CSSProperties}
            aria-label="Volume de captação"
          />
          <div className="voice-volume-marks" aria-hidden="true">
            <span>0%</span>
            <span>50% · original</span>
            <span>100%</span>
          </div>
        </div>

        {/* O TESTE: medidor + ouvir a própria voz, já tratada. */}
        <div className={`voice-test${testing ? ' voice-test-on' : ''}`}>
          <div className="voice-test-meter">
            <Waves size={15} className="voice-test-meter-icon" />
            {preview.error && testing ? (
              <span className="voice-test-error">{preview.error}</span>
            ) : (
              <MicLevelMeter getLevel={preview.level} active={testing && !preview.loading} />
            )}
          </div>
          <div className="voice-test-actions">
            {testing && (
              <button
                type="button"
                className={`voice-test-listen${listening ? ' voice-test-listen-on' : ''}`}
                onClick={toggleListening}
                title="Use fone de ouvido — sem ele, o microfone capta a própria voz de volta"
              >
                {listening ? <Headphones size={14} /> : <Ear size={14} />}
                {listening ? 'Ouvindo' : 'Ouvir minha voz'}
              </button>
            )}
            <button type="button" className="voice-test-toggle" onClick={toggleTest}>
              {testing ? <Square size={12} /> : <Mic size={14} />}
              {testing ? 'Parar teste' : 'Testar microfone'}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default VoiceSettingsSection

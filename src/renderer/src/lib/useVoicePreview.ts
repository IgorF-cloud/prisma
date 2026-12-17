import { useCallback, useEffect, useRef, useState } from 'react'
import type { MicDevice, VoiceChain, VoiceInput } from './voiceEngine'

// A PRÉVIA DO MICROFONE (2026-12-17) — a janela da webcam e a seção de Voz
// das Configurações abrem a mesma cadeia que vai pro ar (voiceEngine.ts),
// só que sem mandar pra lugar nenhum: o medidor lê dela, e o "ouvir meu
// microfone" toca nos alto-falantes.
//
// Reabre quando o MICROFONE muda (é outro dispositivo); ruído e volume
// mudam na cadeia aberta, sem piscar o medidor.

interface VoicePreview {
  devices: MicDevice[]
  loading: boolean
  error: string | null
  // O microfone salvo não existe aqui e a prévia abriu o padrão.
  fellBack: boolean
  level: () => number
  setMonitor: (on: boolean) => void
  retry: () => void
}

export function useVoicePreview(enabled: boolean, input: VoiceInput): VoicePreview {
  const [devices, setDevices] = useState<MicDevice[]>([])
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState<string | null>(null)
  const [fellBack, setFellBack] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const chainRef = useRef<VoiceChain | null>(null)
  const monitorRef = useRef(false)

  // A lista de microfones — e de novo quando um é plugado ou desplugado.
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    async function load(): Promise<void> {
      try {
        const { listMicrophones } = await import('./voiceEngine')
        const list = await listMicrophones()
        if (!cancelled) setDevices(list)
      } catch {
        // O erro de verdade aparece na abertura da cadeia, abaixo.
      }
    }
    void load()
    const onChange = (): void => void load()
    navigator.mediaDevices.addEventListener('devicechange', onChange)
    return () => {
      cancelled = true
      navigator.mediaDevices.removeEventListener('devicechange', onChange)
    }
  }, [enabled, attempt])

  // A cadeia. Só o dispositivo (e o liga/desliga) reabre.
  useEffect(() => {
    if (!enabled) return
    let cancelled = false
    void (async () => {
      try {
        const { openVoiceChain } = await import('./voiceEngine')
        const chain = await openVoiceChain(input)
        if (cancelled) {
          chain.close()
          return
        }
        chainRef.current = chain
        chain.setMonitor(monitorRef.current)
        setFellBack(chain.fellBackToDefault)
        setError(null)
      } catch (err) {
        if (cancelled) return
        const { micErrorMessage } = await import('./voiceEngine')
        setError(micErrorMessage(err))
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
      chainRef.current?.close()
      chainRef.current = null
    }
    // Ruído e volume entram pelos efeitos abaixo, sem reabrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, input.deviceName, attempt])

  useEffect(() => {
    chainRef.current?.setNoiseSuppression(input.noiseSuppression)
  }, [input.noiseSuppression])

  useEffect(() => {
    chainRef.current?.setVolume(input.inputVolume)
  }, [input.inputVolume])

  const level = useCallback(() => chainRef.current?.level() ?? 0, [])

  const setMonitor = useCallback((on: boolean) => {
    monitorRef.current = on
    chainRef.current?.setMonitor(on)
  }, [])

  const retry = useCallback(() => {
    setError(null)
    setLoading(true)
    setAttempt((n) => n + 1)
  }, [])

  return { devices, loading, error, fellBack, level, setMonitor, retry }
}

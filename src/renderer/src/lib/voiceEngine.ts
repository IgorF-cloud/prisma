// O MOTOR DE VOZ (2026-12-17, microfone da live de webcam — app 1.7)
//
// O MESMO arquivo no app e no site (prisma_site_app/src/lib/voiceEngine.ts):
// a voz passa pela mesma cadeia nos dois, e o teste de microfone das
// Configurações toca exatamente o que vai pro ar.
//
//   microfone ─► RNNoise ─► volume ─► mudo ─┬─► saída (MediaStream)  site: vira a trilha publicada
//    (Chromium)  (opcional)  (0–200%)        ├─► PCM (Float32 48 kHz) app: vai pro GStreamer
//                                            ├─► medidor de nível
//                                            └─► "ouvir meu microfone" (o teste)
//
// Por que tudo aqui, e não no GStreamer do app: o `gst-launch` não aceita
// comando nenhum depois de subir — mudo e volume no meio da live exigiriam
// reiniciar a webcam. Aqui eles mudam na hora. O app manda o PCM já
// tratado pro stdin do GStreamer (ver webcamCapture.ts), que só codifica.
//
// SUPRESSÃO DE RUÍDO: RNNoise (xiph, rede neural pequena, full-band a
// 48 kHz) em WASM, via @sapphi-red/web-noise-suppressor (MIT). Testado
// contra o GTCRN da mesma lib, que limpa mais, mas trabalha a 16 kHz — a
// voz sairia com som de telefone.
//
// O processador do RNNoise e o WASM vão EMBUTIDOS no bundle (`?raw` e
// `?url&inline` — o `?inline` sozinho o Vite recusa em .wasm), e não
// como arquivos ao lado: o app de produção roda em
// file://, onde o AudioWorklet e o `fetch` de arquivo local falham. O
// código do processador vira um Blob, e o WASM é decodificado do base64.
//
// O módulo inteiro é carregado sob demanda (import dinâmico) por quem usa
// — são ~300 kB que só interessam a quem liga o microfone.

import { RnnoiseWorkletNode } from '@sapphi-red/web-noise-suppressor'
import rnnoiseWorkletSource from '@sapphi-red/web-noise-suppressor/rnnoiseWorklet.js?raw'
import rnnoiseSimdWasm from '@sapphi-red/web-noise-suppressor/rnnoise_simd.wasm?url&inline'
import rnnoiseWasm from '@sapphi-red/web-noise-suppressor/rnnoise.wasm?url&inline'

export const SAMPLE_RATE = 48000
// 20 ms: o tamanho do pacote do Opus. Um bloco por pacote.
export const PCM_CHUNK_FRAMES = 960

export interface VoiceInput {
  // Nome do microfone (o rótulo do Chromium). `null` = padrão do sistema.
  deviceName: string | null
  noiseSuppression: boolean
  // 0–100; 50 = o volume original do microfone.
  inputVolume: number
}

export interface MicDevice {
  id: string
  name: string
}

export interface VoiceChain {
  // O nome do microfone que abriu de fato (o pedido pode ter caído no
  // padrão do sistema por não existir nesta máquina).
  deviceName: string | null
  fellBackToDefault: boolean
  // A voz tratada, pronta pra publicar (site).
  output: MediaStream
  setVolume: (volume: number) => void
  setMuted: (muted: boolean) => void
  setNoiseSuppression: (on: boolean) => void
  // Nível atual, 0–1 (escala de medidor: -60 dB a 0 dB). Pós-volume e
  // pré-mudo: com o mudo ligado o medidor ainda mostra que a pessoa fala.
  level: () => number
  // Toca a voz tratada nos alto-falantes (o teste das Configurações).
  setMonitor: (on: boolean) => void
  // Recebe blocos de 20 ms de PCM Float32 mono a 48 kHz (app).
  onPcm: (callback: ((chunk: Float32Array) => void) | null) => void
  // O microfone sumiu (desconectado) — a cadeia já parou.
  onEnded: (callback: (() => void) | null) => void
  close: () => void
}

// O Chromium lista "Padrão - ..." e "Comunicações - ..." como entradas à
// parte (ids `default` e `communications`). O "padrão do sistema" é uma
// opção nossa, então essas saem da lista.
const VIRTUAL_IDS = new Set(['default', 'communications'])

// O Chromium põe " (vid:pid)" no fim do nome de microfone USB.
function cleanName(label: string): string {
  return label.replace(/\s*\([0-9a-f]{4}:[0-9a-f]{4}\)\s*$/i, '').trim()
}

// Sem abrir o microfone: os nomes só vêm se a página já teve acesso —
// antes disso, `name` vem VAZIO (e quem mostra a lista decide o que
// fazer com isso).
export async function enumerateMics(): Promise<MicDevice[]> {
  const all = await navigator.mediaDevices.enumerateDevices()
  return all
    .filter((d) => d.kind === 'audioinput' && !VIRTUAL_IDS.has(d.deviceId))
    .map((d) => ({ id: d.deviceId, name: cleanName(d.label) }))
}

// A lista de microfones COM nome. Os nomes só vêm depois de a página ter
// pedido acesso ao microfone uma vez — sem isso, abre e fecha o padrão.
export async function listMicrophones(): Promise<MicDevice[]> {
  const all = await navigator.mediaDevices.enumerateDevices()
  const mics = all.filter((d) => d.kind === 'audioinput')
  if (mics.length > 0 && mics.every((d) => !d.label)) {
    const probe = await navigator.mediaDevices.getUserMedia({ audio: true })
    probe.getTracks().forEach((track) => track.stop())
  }
  return (await enumerateMics()).map((d, index) => ({
    ...d,
    name: d.name || `Microfone ${index + 1}`
  }))
}

// O erro do `getUserMedia`, no que a pessoa pode fazer a respeito.
export function micErrorMessage(err: unknown): string {
  const name = (err as { name?: string })?.name
  if (name === 'NotAllowedError' || name === 'SecurityError') {
    return 'O acesso ao microfone foi bloqueado. Libere nas configurações de privacidade.'
  }
  if (name === 'NotReadableError' || name === 'AbortError') {
    return 'O microfone está sendo usado de forma exclusiva por outro programa.'
  }
  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Nenhum microfone encontrado.'
  }
  return 'Não foi possível abrir o microfone.'
}

// 0–100 → ganho: 50 é 1×, 100 é 2×, 0 é mudo.
export function volumeToGain(volume: number): number {
  return Math.max(0, Math.min(100, volume)) / 50
}

// --- Os módulos do AudioWorklet ------------------------------------------

let rnnoiseBinary: ArrayBuffer | null = null

function base64DataUrlToBuffer(dataUrl: string): ArrayBuffer {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1)
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes.buffer
}

function wasmBinary(): ArrayBuffer {
  if (!rnnoiseBinary) {
    // SIMD quando o motor de WASM tem (todo Chromium atual, Firefox e
    // Safari 16.4+). O byte-code abaixo é o teste padrão de SIMD.
    const simd = WebAssembly.validate(
      new Uint8Array([
        0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0,
        253, 15, 253, 98, 11
      ])
    )
    rnnoiseBinary = base64DataUrlToBuffer(simd ? rnnoiseSimdWasm : rnnoiseWasm)
  }
  // O worklet recebe uma CÓPIA: o buffer vai por postMessage a cada nó.
  return rnnoiseBinary.slice(0)
}

// O "grampo" de PCM: junta os quadros de 128 do AudioWorklet em blocos de
// 20 ms e manda pro lado de fora. Escrito aqui como texto pelo mesmo
// motivo do RNNoise (vira Blob).
const PCM_TAP_SOURCE = `
class PrismaPcmTap extends AudioWorkletProcessor {
  constructor() {
    super()
    this.buffer = new Float32Array(${PCM_CHUNK_FRAMES})
    this.filled = 0
  }
  process(inputs) {
    const channel = inputs[0] && inputs[0][0]
    const frames = channel ? channel.length : 128
    for (let i = 0; i < frames; i++) {
      this.buffer[this.filled++] = channel ? channel[i] : 0
      if (this.filled === ${PCM_CHUNK_FRAMES}) {
        this.port.postMessage(this.buffer, [this.buffer.buffer])
        this.buffer = new Float32Array(${PCM_CHUNK_FRAMES})
        this.filled = 0
      }
    }
    return true
  }
}
registerProcessor('prisma-pcm-tap', PrismaPcmTap)
`

const loadedContexts = new WeakSet<AudioContext>()

async function addModules(ctx: AudioContext): Promise<void> {
  if (loadedContexts.has(ctx)) return
  for (const source of [rnnoiseWorkletSource, PCM_TAP_SOURCE]) {
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))
    try {
      await ctx.audioWorklet.addModule(url)
    } finally {
      URL.revokeObjectURL(url)
    }
  }
  loadedContexts.add(ctx)
}

// --- Abrir o microfone ----------------------------------------------------

async function openStream(
  deviceName: string | null
): Promise<{ stream: MediaStream; name: string | null; fellBack: boolean }> {
  // Sem eco/ruído/ganho automáticos do Chromium: o ruído é do RNNoise, e
  // o volume é o que a pessoa escolheu. Mono: é voz.
  const base: MediaTrackConstraints = {
    channelCount: 1,
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: false
  }

  if (deviceName) {
    // Com os nomes (abre e fecha o padrão se a página nunca pediu acesso).
    const mics = await listMicrophones()
    const match = mics.find((m) => m.name === deviceName)
    if (match) {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { ...base, deviceId: { exact: match.id } }
      })
      return { stream, name: match.name, fellBack: false }
    }
  }

  // Padrão do sistema — pedido, ou o microfone salvo não existe aqui.
  const stream = await navigator.mediaDevices.getUserMedia({ audio: base })
  return { stream, name: null, fellBack: deviceName !== null }
}

export async function openVoiceChain(input: VoiceInput): Promise<VoiceChain> {
  const { stream, name, fellBack } = await openStream(input.deviceName)

  const ctx = new AudioContext({ sampleRate: SAMPLE_RATE, latencyHint: 'interactive' })
  try {
    await addModules(ctx)
  } catch (err) {
    stream.getTracks().forEach((track) => track.stop())
    void ctx.close()
    throw err
  }
  // Um AudioContext criado fora de um gesto nasce suspenso.
  if (ctx.state === 'suspended') await ctx.resume().catch(() => undefined)

  const source = ctx.createMediaStreamSource(stream)
  const rnnoise = new RnnoiseWorkletNode(ctx, { maxChannels: 1, wasmBinary: wasmBinary() })
  const volume = ctx.createGain()
  volume.gain.value = volumeToGain(input.inputVolume)
  const analyser = ctx.createAnalyser()
  analyser.fftSize = 1024
  const mute = ctx.createGain()
  const destination = ctx.createMediaStreamDestination()
  destination.channelCount = 1
  const monitor = ctx.createGain()
  monitor.gain.value = 0
  const tap = new AudioWorkletNode(ctx, 'prisma-pcm-tap', {
    numberOfInputs: 1,
    numberOfOutputs: 0,
    channelCount: 1,
    channelCountMode: 'explicit'
  })

  let suppress = input.noiseSuppression
  function route(): void {
    source.disconnect()
    rnnoise.disconnect()
    if (suppress) {
      source.connect(rnnoise)
      rnnoise.connect(volume)
    } else {
      source.connect(volume)
    }
  }
  route()
  volume.connect(analyser)
  volume.connect(mute)
  mute.connect(destination)
  mute.connect(tap)
  mute.connect(monitor)
  monitor.connect(ctx.destination)

  let pcmCallback: ((chunk: Float32Array) => void) | null = null
  tap.port.onmessage = (event: MessageEvent<Float32Array>) => pcmCallback?.(event.data)

  const samples = new Float32Array(analyser.fftSize)
  let closed = false
  let endedCallback: (() => void) | null = null

  function close(): void {
    if (closed) return
    closed = true
    tap.port.onmessage = null
    stream.getTracks().forEach((track) => {
      track.onended = null
      track.stop()
    })
    destination.stream.getTracks().forEach((track) => track.stop())
    rnnoise.destroy()
    void ctx.close().catch(() => undefined)
  }

  const micTrack = stream.getAudioTracks()[0]
  if (micTrack) {
    micTrack.onended = () => {
      close()
      endedCallback?.()
    }
  }

  return {
    deviceName: name,
    fellBackToDefault: fellBack,
    output: destination.stream,
    setVolume: (value) => {
      volume.gain.setTargetAtTime(volumeToGain(value), ctx.currentTime, 0.02)
    },
    setMuted: (muted) => {
      mute.gain.setTargetAtTime(muted ? 0 : 1, ctx.currentTime, 0.01)
    },
    setNoiseSuppression: (on) => {
      if (on === suppress || closed) return
      suppress = on
      route()
    },
    level: () => {
      if (closed) return 0
      analyser.getFloatTimeDomainData(samples)
      let sum = 0
      for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i]
      const rms = Math.sqrt(sum / samples.length)
      const db = rms > 0 ? 20 * Math.log10(rms) : -100
      return Math.max(0, Math.min(1, (db + 60) / 60))
    },
    setMonitor: (on) => {
      monitor.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, 0.02)
    },
    onPcm: (callback) => {
      pcmCallback = callback
    },
    onEnded: (callback) => {
      endedCallback = callback
    },
    close
  }
}

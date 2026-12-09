import type { NamNode } from "neural-amp-modeler-wasm/engine"
import { AudioNamEngine } from "./AudioNamEngine"
import { AudioSource, type AudioInputMode } from "./AudioSource"
import { AudioSignalChain } from "./AudioSignalChain"
import type { EqBand } from "./AudioEqualization"

type AudioContextWithOutputSelect = AudioContext & {
  // Limited browser support for setting an output device
  // https://webaudio.github.io/web-audio-api/#dom-audiocontext-setsinkid
  setSinkId: (deviceId: string) => Promise<void>
}

export interface AudioEngineInitOptions {
  namModelId?: number
  outputDeviceId?: string | null
  inputVolume?: number
  outputVolume?: number
}

export class AudioEngine {
  private audioContext: AudioContext | AudioContextWithOutputSelect | null = null
  private audioSource: AudioSource = new AudioSource()
  private audioSignalChain: AudioSignalChain = new AudioSignalChain()
  private namNode: NamNode | null = null
  private _canChangeOutputDevice: boolean = false
  private isDisposed = false
  
  get canChangeOutputDevices(): boolean {
    return this._canChangeOutputDevice
  }

  private doesBrowserSupportOutputSelection(context: AudioContext): boolean {
    return 'setSinkId' in context && typeof context.setSinkId === 'function'
  }

  private async initializeAudioContext() {
    const context = new AudioContext({ latencyHint: 'interactive' })
    this._canChangeOutputDevice = this.doesBrowserSupportOutputSelection(context)
    this.audioContext = this._canChangeOutputDevice ? context as AudioContextWithOutputSelect : context
  }
  private async initializeNamNode(modelId?: number) {
    if (this.audioContext && !this.namNode) {
      this.namNode = await AudioNamEngine.createNamNode(this.audioContext, modelId)
    }
  }

  static async create(): Promise<AudioEngine> {
    const engine = new AudioEngine()
    await engine.initializeAudioContext()
    await engine.initializeNamNode()
    engine.audioSignalChain?.initializeSignalChain(engine.audioContext, engine.namNode)
    return engine
  }

  async dispose() {
    if (this.isDisposed) {
      return
    }

    this.isDisposed = true
    if (this.namNode) {
      await AudioNamEngine.disposeNamNode(this.namNode)
      this.namNode = null
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      await this.audioContext.close()
      this.audioContext = null
    }
  }

  async setOutputDeviceId(deviceId: string | null) {
    if (!this.audioContext || !this._canChangeOutputDevice) {
      return
    }
    await (this.audioContext as AudioContextWithOutputSelect).setSinkId(deviceId ?? '')
  }

  async setNamModel(modelId: number) {
    if (!this.namNode) {
      return
    }
    await AudioNamEngine.loadNamModel(this.namNode, modelId)
  }

  private async playSource(inputMode: AudioInputMode) {
    if (this.audioContext && this.audioSource) {
      await this.audioSource.loadSource(this.audioContext, inputMode)
      this.audioSignalChain.playSource(this.audioSource.sourceNode)
    }
  }

  async playDemo(sourceUrl: string) {
    if (this.audioContext && this.audioSource) {
      await this.audioSource.loadAudioBuffer(this.audioContext, sourceUrl)
      this.playSource('demo')
    }
  }

  async stopDemoPlayback() {
    this.audioSignalChain?.stopSource()
  }

  async startStream(inputDeviceId: string | null) {
    if (this.audioContext && this.audioSource) {
      await this.audioSource.loadMediaStream(inputDeviceId)
      this.playSource('live')
    }
  }

  async endStream() {
    this.audioSignalChain?.stopSource()
    this.audioSource?.disposeStream()
  }

  setInputVolume(linearGain: number) {
    if (this.audioContext && linearGain >= 0) {
      this.audioSignalChain?.setInputVolume(this.audioContext, linearGain)
    }
  }

  setOutputVolume(linearGain: number) {
    if (this.audioContext && linearGain >= 0) {
      this.audioSignalChain?.setOutputVolume(this.audioContext, linearGain)
    }
  }

  setEqGain(band: EqBand, gainDb: number) {
    if (this.audioContext && band) {
      this.audioSignalChain?.setEqBandGain(this.audioContext, band, gainDb)
    }
  }
}
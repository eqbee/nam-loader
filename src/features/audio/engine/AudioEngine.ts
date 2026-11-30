import type { NamNode } from "neural-amp-modeler-wasm/engine"
import { AudioNamEngine } from "./AudioNamEngine"

type AudioContextWithOutputSelect = AudioContext & {
  // Limited browser support for setting an output device
  // https://webaudio.github.io/web-audio-api/#dom-audiocontext-setsinkid
  setSinkId: (deviceId: string) => Promise<void>
}

export class AudioEngine {
  private _audioContext: AudioContext | AudioContextWithOutputSelect | null = null
  private _canChangeOutputDevice: boolean = false
  private _namNode: NamNode | null = null

  get audioContext(): AudioContext | null {
    return this._audioContext
  }
  get canChangeOutputDevices(): boolean {
    return this._canChangeOutputDevice
  }
  get namNode(): NamNode | null {
    return this._namNode
  }

  private doesBrowserSupportOutputSelection(context: AudioContext): boolean {
    return 'setSinkId' in context && typeof context.setSinkId === 'function'
  }

  private async initializeAudioContext() {
    const context = new AudioContext()
    this._canChangeOutputDevice = this.doesBrowserSupportOutputSelection(context)
    this._audioContext = this._canChangeOutputDevice ? context as AudioContextWithOutputSelect : context
  }
  private async initializeNamNode() {
    if (this._audioContext && !this._namNode) {
      this._namNode = await AudioNamEngine.createNamNode(this._audioContext)
    }
  }

  static async create(): Promise<AudioEngine> {
    const engine = new AudioEngine()
    await engine.initializeAudioContext()
    await engine.initializeNamNode()
    return engine
  }

  async setOutputDeviceId(deviceId: string | null) {
    if (!this._audioContext || !this._canChangeOutputDevice) {
      return
    }
    await (this._audioContext as AudioContextWithOutputSelect).setSinkId(deviceId ?? '')
  }

  async setNamModel(modelId: number) {
    if (!this._namNode) {
      return
    }
    await AudioNamEngine.loadNamModel(this._namNode, modelId)
  }
  async enableNamNode(enabled: boolean, modelId?: number) {
    if (!this._namNode) {
      return
    }
    await AudioNamEngine.toggleNamNode(this._namNode, enabled, modelId)
  }
}
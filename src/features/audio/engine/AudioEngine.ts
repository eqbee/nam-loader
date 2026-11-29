type AudioContextWithOutputSelect = AudioContext & {
  // Limited browser support for setting an output device
  // https://webaudio.github.io/web-audio-api/#dom-audiocontext-setsinkid
  setSinkId: (deviceId: string) => Promise<void>
}

export class AudioEngine {
  private _audioContext: AudioContext | AudioContextWithOutputSelect | null = null
  private _canChangeOutputDevice: boolean = false
  
  get audioContext(): AudioContext | null {
    return this._audioContext
  }
  get canChangeOutputDevices(): boolean {
    return this._canChangeOutputDevice
  }

  async setOutputDeviceId(deviceId: string | null) {
    if (!this._audioContext || !this._canChangeOutputDevice) {
      return
    }
    await (this._audioContext as AudioContextWithOutputSelect).setSinkId(deviceId ?? '')
  }

  private doesBrowserSupportOutputSelection(context: AudioContext): boolean {
    return 'setSinkId' in context && typeof context.setSinkId === 'function'
  }
    
  private initializeAudioContext() {
    const context = new AudioContext()
    this._canChangeOutputDevice = this.doesBrowserSupportOutputSelection(context)
    this._audioContext = this._canChangeOutputDevice ? context as AudioContextWithOutputSelect : context
  }

  constructor() {
    this.initializeAudioContext()
  }
}
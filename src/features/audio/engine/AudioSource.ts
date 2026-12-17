export type AudioInputMode = 'demo' | 'live'
export const DEFAULT_INPUT_MODE: AudioInputMode = 'live'

const getUserMediaConstraints = (deviceId: string | null): MediaStreamConstraints => {
  return {
    audio: {
      deviceId: deviceId ?? '',
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
      channelCount: 1
    },
    video: false
  }
}

export class AudioSource {
  private source: AudioBufferSourceNode | MediaStreamAudioSourceNode | null = null
  private sourceUrl: string | null = null
  private mediaStream: MediaStream | null = null
  private audioBuffer: AudioBuffer | null = null
  private streamInputDeviceId: string | null = null

  get sourceNode() {
    return this.source
  }

  isStreamLoaded(): boolean {
    return !!this.mediaStream
  }

  async loadMediaStream(deviceId: string | null) {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      throw new Error('Live audio capture is unsupported in this browser')
    }

    if (!this.mediaStream || this.streamInputDeviceId !== deviceId) {
      this.disposeStream() // dispose any existing stream
      this.mediaStream = await navigator.mediaDevices.getUserMedia(getUserMediaConstraints(deviceId))
      this.streamInputDeviceId = deviceId
    }
  }
  async loadAudioBuffer(context: AudioContext, sourceUrl: string) {
    // decoding audio data is resource heavy. Only do it in the event the source has changed
    if (context && this.sourceUrl !== sourceUrl) {
      const sourceResponse = await fetch(sourceUrl)
      if (!sourceResponse.ok) {
        throw new Error(`Failed to load wav: ${sourceResponse.status}`)
      }

      const buffer = await context.decodeAudioData(
        await sourceResponse.arrayBuffer()
      )
      this.audioBuffer = buffer;
      this.sourceUrl = sourceUrl
    }
  }
  async loadSource(context: AudioContext, inputMode: AudioInputMode) {
    if (!context || !inputMode) return

    if (inputMode === 'demo' && this.audioBuffer) {
      this.source = context.createBufferSource()
      this.source.buffer = this.audioBuffer
      this.source.loop = true
      return
    }
    if (inputMode === 'live' && this.mediaStream) {
      this.source = context.createMediaStreamSource(this.mediaStream)
    }
  }

  disposeStream() {
    if (this.source instanceof MediaStreamAudioSourceNode) {
      this.source.disconnect()
    }
    this.source = null
    this.mediaStream?.getTracks()?.forEach(track => track.stop())
    this.mediaStream = null
    this.streamInputDeviceId = null
  }
}
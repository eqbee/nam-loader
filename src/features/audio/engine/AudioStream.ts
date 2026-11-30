import type { AudioEngine } from "./AudioEngine";
import { AudioVolume } from "./AudioVolume";

const getUserMediaConstraints = (deviceId: string): MediaStreamConstraints => {
  return {
    audio: {
      deviceId,
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false
    },
    video: false
  }
}

export class AudioStream {
  private audioEngine: AudioEngine | null = null
  private audioStream: MediaStream | null = null
  private audioStreamSource: MediaStreamAudioSourceNode | null = null
  private inputVolumeGainNode: GainNode | null = null
  private outputVolumeGainNode: GainNode | null = null
  private deviceId: string | null = null
  private isAudioStreamActive: boolean = false

  get streamDeviceId(): string | null {
    return this.deviceId
  }

  constructor(audioEngine: AudioEngine) {
    this.audioEngine = audioEngine
  }

  async setDeviceId(deviceId: string | null) {
    this.deviceId = deviceId

    // If stream is active, end it and start a new stream with the new deviceId
    if (this.isAudioStreamActive) {
      this.endAudioStream()
      // TODO - add error check if new stream is not able to start
      this.startAudioStream()
    }
  }

  // Note: this will trigger a request for microphone access in the browser
  private async loadAudioStream(deviceId: string | null) {
    // If no deviceId is provided, use default microphone
    if (!deviceId) {
      this.audioStream = await navigator.mediaDevices.getUserMedia({ audio: true })
      return
    }
    
    this.audioStream = await navigator.mediaDevices.getUserMedia(getUserMediaConstraints(deviceId))
  }

  private loadSource(context: AudioContext | null, stream: MediaStream | null) {
    if (!context || !stream) {
      return
    }
    const source = context.createMediaStreamSource(stream)
    
    this.inputVolumeGainNode = context.createGain()
    this.outputVolumeGainNode = context.createGain()

    const namNode = this.audioEngine?.namNode

    source.connect(this.inputVolumeGainNode)
    if (namNode) {
      this.inputVolumeGainNode.connect(namNode)
      namNode.connect(this.outputVolumeGainNode)
    } else {
      this.inputVolumeGainNode.connect(this.outputVolumeGainNode)
    }
    // TODO - EQ, etc nodes go here
    this.outputVolumeGainNode.connect(context.destination)
    this.audioStreamSource = source
  }

  async startAudioStream() {
    if (!this.audioEngine) {
      return
    }

    await this.loadAudioStream(this.deviceId)
    this.loadSource(this.audioEngine.audioContext, this.audioStream)

    this.isAudioStreamActive = true
  }

  endAudioStream() {
    if (this.audioStreamSource) {
      this.audioStreamSource.disconnect()
      this.audioStreamSource = null
    }
    if (this.audioStream) {
      this.audioStream.getTracks()?.forEach(track => track.stop())
      this.audioStream = null
    }
    this.isAudioStreamActive = false
  }

  setInputVolumeDb(volume: number) {
    if (this.audioEngine?.audioContext && this.inputVolumeGainNode) {
      const currentTime = this.audioEngine.audioContext.currentTime
      AudioVolume.setVolume(this.inputVolumeGainNode, volume, currentTime)
    }
  }
  setOutputVolumeDb(volume: number) {
    if (this.audioEngine?.audioContext && this.outputVolumeGainNode) {
      const currentTime = this.audioEngine.audioContext.currentTime
      AudioVolume.setVolume(this.outputVolumeGainNode, volume, currentTime)
    }
  }
  muteOutputVolume() {
    if (this.audioEngine?.audioContext && this.outputVolumeGainNode) {
      const currentTime = this.audioEngine.audioContext.currentTime
      AudioVolume.muteVolume(this.outputVolumeGainNode, currentTime)
    }
  }
}
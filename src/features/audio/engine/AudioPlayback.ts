import type { AudioEngine } from "@/features/audio/engine/AudioEngine";
import { AudioVolume } from "./AudioVolume";

export class AudioPlayback {
  private audioBuffer: AudioBuffer | null = null
  private audioBufferSource: AudioBufferSourceNode | null = null
  private audioEngine: AudioEngine | null = null
  private sourceUrl: string | null = null
  private inputVolumeGainNode: GainNode | null = null
  private outputVolumeGainNode: GainNode | null = null
  private onEnded: () => void | undefined

  get playbackSourceUrl(): string | null {
    return this.sourceUrl
  }

  constructor(audioEngine: AudioEngine, sourceUrl: string, onEnded: () => void | undefined) {
    this.audioEngine = audioEngine
    this.sourceUrl = sourceUrl
    this.onEnded = onEnded
  }

  private async loadSource(context: AudioContext | null, sourceUrl: string | null, loop?: boolean) {
    if (!context || !sourceUrl) {
      return
    }
    // decoding audio data is expensive, we only need to do it once
    if (!this.audioBuffer) {
      const sourceResponse = await fetch(sourceUrl)
      const buffer = await context.decodeAudioData(
        await sourceResponse.arrayBuffer()
      )
      this.audioBuffer = buffer;
    }

    const source = context.createBufferSource()
    source.buffer = this.audioBuffer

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
    source.loop = !!loop
    this.audioBufferSource = source

    source.onended = () => {
      source.disconnect()

      if (this.audioBufferSource === source) {
        this.audioBufferSource = null
        this.onEnded?.()
      }
    }
  }

  async play(loop?: boolean) {
    const context = this.audioEngine?.audioContext
    if (context) {
      await this.loadSource(context, this.sourceUrl, loop)
      this.audioBufferSource?.start()
    }
  }

  stop() {
    this.audioBufferSource?.stop()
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
import type { NamNode } from "neural-amp-modeler-wasm/engine"
import { AudioVolume } from "./AudioVolume"

export class AudioSignalChain {
  private inputVolumeGainNode: GainNode | null = null
  private outputVolumeGainNode: GainNode | null = null
  private source: AudioBufferSourceNode | MediaStreamAudioSourceNode | null = null

  initializeSignalChain(context: AudioContext | null, namNode: NamNode | null) {
    if (!context) return

    this.inputVolumeGainNode = context.createGain()
    this.outputVolumeGainNode = context.createGain()

    if (namNode) {
      this.inputVolumeGainNode.connect(namNode).connect(this.outputVolumeGainNode)
    } else {
      this.inputVolumeGainNode.connect(this.outputVolumeGainNode)
    }
    this.outputVolumeGainNode.connect(context.destination)
  }

  private connectSource(source: AudioBufferSourceNode | MediaStreamAudioSourceNode | null) {
    if (!source || !this.inputVolumeGainNode) return

    if (this.source) {
      this.source.disconnect()
    }
    this.source = source
    this.source.connect(this.inputVolumeGainNode)
  }

  playSource(source: AudioBufferSourceNode | MediaStreamAudioSourceNode | null) {
    if (source) {
      this.connectSource(source)
    } 
    // For file playback, AudioBufferSourceNode.start() must be invoked
    // Stream playback just requires connecting the source
    if (this.source instanceof AudioBufferSourceNode) {
      this.source?.start() 
    }
  }

  stopSource() {
    if (this.source) {
      this.source.disconnect()
    }
    // For file playback, AudioBufferSourceNode.stop() must be invoked
    // Stream playback just requires disconnecting the source
    if (this.source instanceof AudioBufferSourceNode) {
      this.source.stop()
    }
    this.source = null
  }

  setInputVolume(context: AudioContext, linearGain: number) {
    if (context && this.inputVolumeGainNode) {
      const currentTime = context.currentTime
      AudioVolume.setVolume(this.inputVolumeGainNode, linearGain, currentTime)
    }
  }
  setOutputVolume(context: AudioContext, linearGain: number) {
    if (context && this.outputVolumeGainNode) {
      const currentTime = context.currentTime
      AudioVolume.setVolume(this.outputVolumeGainNode, linearGain, currentTime)
    }
  }
}
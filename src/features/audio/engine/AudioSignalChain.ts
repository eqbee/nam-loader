import { AudioVolume } from "./AudioVolume"
import { AudioEqualization, EQ_DEFAULT_VALUE, EQ_HIGH_FREQUENCY, EQ_LOW_FREQUENCY, EQ_MID_FREQUENCY, EQ_MID_Q_VALUE, type EqBand } from "./AudioEqualization"
import type { AudioAmplifierRig } from "./AudioAmplifier"

const HIGH_PASS_FREQUENCY = 80
const LOW_PASS_FREQUENCY = 8000
const HIGH_LOW_PASS_FILTER_Q = 0.707
const SAFETY_LIMITER_THRESHOLD = -1.0
const SAFETY_LIMITER_KNEE = 0
const SAFETY_LIMITER_RATIO = 20
const SAFETY_LIMITER_ATTACK = 0.001
const SAFETY_LIMITER_RELEASE = 0.05

export class AudioSignalChain {
  private inputVolumeGainNode: GainNode | null = null
  private outputVolumeGainNode: GainNode | null = null
  private lowEqNode: BiquadFilterNode | null = null
  private midEqNode: BiquadFilterNode | null = null
  private highEqNode: BiquadFilterNode | null = null
  private source: AudioBufferSourceNode | MediaStreamAudioSourceNode | null = null

  initializeSignalChain(context: AudioContext | null, ampRig: AudioAmplifierRig | null) {
    if (!context) return

    this.inputVolumeGainNode = context.createGain()
    this.outputVolumeGainNode = context.createGain()

    // Guitar-specific filters/shaping to improve sound
    const preampHighPassFilter = context.createBiquadFilter();
    preampHighPassFilter.type = 'highpass'
    preampHighPassFilter.frequency.value = HIGH_PASS_FREQUENCY
    preampHighPassFilter.Q.value = HIGH_LOW_PASS_FILTER_Q

    const postampLowPassFilter = context.createBiquadFilter()
    postampLowPassFilter.type = 'lowpass'
    postampLowPassFilter.frequency.value = LOW_PASS_FREQUENCY
    postampLowPassFilter.Q.value = HIGH_LOW_PASS_FILTER_Q

    // brickwall safety limiter
    const safetyLimiter = context.createDynamicsCompressor()
    safetyLimiter.threshold.value = SAFETY_LIMITER_THRESHOLD
    safetyLimiter.knee.value = SAFETY_LIMITER_KNEE
    safetyLimiter.ratio.value = SAFETY_LIMITER_RATIO
    safetyLimiter.attack.value = SAFETY_LIMITER_ATTACK
    safetyLimiter.release.value = SAFETY_LIMITER_RELEASE

    // 3-band EQ
    this.lowEqNode = context.createBiquadFilter()
    this.lowEqNode.type = 'lowshelf'
    this.lowEqNode.frequency.value = EQ_LOW_FREQUENCY
    this.lowEqNode.gain.value = EQ_DEFAULT_VALUE
    this.midEqNode = context.createBiquadFilter()
    this.midEqNode.type = 'peaking'
    this.midEqNode.frequency.value = EQ_MID_FREQUENCY
    this.midEqNode.Q.value = EQ_MID_Q_VALUE
    this.midEqNode.gain.value = EQ_DEFAULT_VALUE
    this.highEqNode = context.createBiquadFilter()
    this.highEqNode.type = 'highshelf'
    this.highEqNode.frequency.value = EQ_HIGH_FREQUENCY
    this.highEqNode.gain.value = EQ_DEFAULT_VALUE

    this.inputVolumeGainNode.connect(preampHighPassFilter)

    if (ampRig && ampRig.headNode && ampRig.cabinetNode) { // connect the "amp" and EQ
      preampHighPassFilter
        .connect(ampRig.headNode)
        .connect(this.lowEqNode)
        .connect(this.midEqNode)
        .connect(this.highEqNode)
        .connect(ampRig.cabinetNode)
        .connect(postampLowPassFilter)
    } else {
      preampHighPassFilter.connect(postampLowPassFilter)
    }

    postampLowPassFilter
      .connect(this.outputVolumeGainNode)
      .connect(safetyLimiter)
      .connect(context.destination)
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
  setEqBandGain(context: AudioContext, band: EqBand, gainDb: number) {
    if (!context) return

    switch (band) {
      case 'low':
        if (this.lowEqNode) AudioEqualization.setEqBand(context, this.lowEqNode, gainDb)
        return
      case 'mid':
        if (this.midEqNode) AudioEqualization.setEqBand(context, this.midEqNode, gainDb)
        return
      case 'high':
        if (this.highEqNode) AudioEqualization.setEqBand(context, this.highEqNode, gainDb)
        return
      default:
        // do nothing
        return  
    }
  }

}
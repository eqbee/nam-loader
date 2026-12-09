const CLAMPED_EQ_DB = 12
const TIME_CONSTANT = 0.015

export type EqBand = 'low' | 'mid' | 'high'
export const EQ_MIN_VALUE = -(CLAMPED_EQ_DB)
export const EQ_MAX_VALUE = CLAMPED_EQ_DB
export const EQ_STEP_VALUE = 0.5
export const EQ_DEFAULT_VALUE = 0
export const EQ_LOW_FREQUENCY = 120
export const EQ_MID_FREQUENCY = 750
export const EQ_MID_Q_VALUE = 0.9
export const EQ_HIGH_FREQUENCY = 3200

export class AudioEqualization {
  static setEqBand(context: AudioContext, node: BiquadFilterNode, gainDb: number) {
    if (context && node) {
      const clampedDb = Math.max(-(CLAMPED_EQ_DB), Math.min(CLAMPED_EQ_DB, gainDb))
      const currentTime = context.currentTime
      node.gain.setTargetAtTime(clampedDb, currentTime, TIME_CONSTANT)
    }
  }
}
export const DEFAULT_INPUT_VOLUME_DB = 0
export const INPUT_MIN_VOLUME_DB = -24
export const INPUT_MAX_VOLUME_DB = 24
export const INPUT_VOLUME_STEP_DB = 1

export const DEFAULT_OUTPUT_VOLUME_DB = -6
export const OUTPUT_MIN_VOLUME_DB = -60
export const OUTPUT_MAX_VOLUME_DB = 12
export const OUTPUT_VOLUME_STEP_DB = 1

const VOLUME_CHANGE_TIME_CONSTANT = 0.02

export class AudioVolume {
  static setVolume = (gainNode: GainNode, volumeDb: number, currentTime: number) => {
    gainNode.gain.cancelScheduledValues(currentTime)
    const linearGain = this.getLinearGain(volumeDb)
    gainNode.gain.setTargetAtTime(linearGain, currentTime, VOLUME_CHANGE_TIME_CONSTANT)
  }

  static muteVolume = (gainNode: GainNode, currentTime: number) => {
    gainNode.gain.cancelScheduledValues(currentTime)
    gainNode.gain.setTargetAtTime(0, currentTime, VOLUME_CHANGE_TIME_CONSTANT)
  }

  private static getLinearGain = (volumeDb: number): number => {
    return 10 ** (volumeDb / 20)
  }
}
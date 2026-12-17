import { describe, expect, it } from 'vitest'
import { MockAudioNode } from '@/test/mocks/webAudio'
import { AudioVolume } from '../AudioVolume'

describe('AudioVolume', () => {
  it('converts representative decibel values to linear gain', () => {
    expect(AudioVolume.getLinearGain(-20)).toBeCloseTo(0.1)
    expect(AudioVolume.getLinearGain(0)).toBe(1)
    expect(AudioVolume.getLinearGain(6)).toBeCloseTo(1.995262)
  })

  it('smoothly updates a gain parameter', () => {
    const gainNode = new MockAudioNode()

    AudioVolume.setVolume(gainNode as unknown as GainNode, 0.5, 2)

    expect(gainNode.gain.cancelScheduledValues).toHaveBeenCalledWith(2)
    expect(gainNode.gain.setTargetAtTime).toHaveBeenCalledWith(0.5, 2, 0.02)
  })

  it('ignores negative gain and negative timestamps', () => {
    const gainNode = new MockAudioNode()

    AudioVolume.setVolume(gainNode as unknown as GainNode, -1, 2)
    AudioVolume.setVolume(gainNode as unknown as GainNode, 1, -1)

    expect(gainNode.gain.cancelScheduledValues).not.toHaveBeenCalled()
    expect(gainNode.gain.setTargetAtTime).not.toHaveBeenCalled()
  })
})

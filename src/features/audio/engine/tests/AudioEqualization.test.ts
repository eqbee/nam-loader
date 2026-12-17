import { describe, expect, it } from 'vitest'
import { MockAudioNode, MockAudioContext } from '@/test/mocks/webAudio'
import { AudioEqualization, EQ_MAX_VALUE, EQ_MIN_VALUE } from '../AudioEqualization'

describe('AudioEqualization', () => {
  it('schedules the gain for the requested EQ band', () => {
    const context = new MockAudioContext()
    const node = new MockAudioNode()

    AudioEqualization.setEqBand(context as unknown as AudioContext, node as unknown as BiquadFilterNode, 4.5)

    expect(node.gain.setTargetAtTime).toHaveBeenCalledWith(4.5, 1, 0.015)
  })

  it('clamps gains to supported boundaries', () => {
    const context = new MockAudioContext()
    const node = new MockAudioNode()

    AudioEqualization.setEqBand(context as unknown as AudioContext, node as unknown as BiquadFilterNode, 100)
    expect(node.gain.setTargetAtTime).toHaveBeenLastCalledWith(EQ_MAX_VALUE, 1, 0.015)

    AudioEqualization.setEqBand(context as unknown as AudioContext, node as unknown as BiquadFilterNode, -100)
    expect(node.gain.setTargetAtTime).toHaveBeenLastCalledWith(EQ_MIN_VALUE, 1, 0.015)
  })
})

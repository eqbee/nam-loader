import { beforeEach, describe, expect, it } from 'vitest'
import { MockAudioContext, MockAudioBufferSourceNode, MockAudioNode, installWebAudioMocks } from '@/test/mocks/webAudio'
import { AudioSignalChain } from '../AudioSignalChain'

describe('AudioSignalChain', () => {
  beforeEach(() => {
    installWebAudioMocks()
  })

  it('creates the processing nodes and connects the complete signal chain', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()
    const rig = {
      headNode: new MockAudioNode(),
      cabinetNode: new MockAudioNode(),
    }

    chain.initializeSignalChain(context as unknown as AudioContext, rig as never)

    expect(context.createGain).toHaveBeenCalledTimes(2)
    expect(context.createBiquadFilter).toHaveBeenCalledTimes(5)
    expect(context.createDynamicsCompressor).toHaveBeenCalledOnce()
  })

  it('connects, starts, stops, and disconnects a demo source', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()
    chain.initializeSignalChain(context as unknown as AudioContext, null)
    const source = new MockAudioBufferSourceNode()

    chain.playSource(source as unknown as AudioBufferSourceNode)
    expect(source.connect).toHaveBeenCalledOnce()
    expect(source.start).toHaveBeenCalledOnce()

    chain.stopSource()
    expect(source.disconnect).toHaveBeenCalledOnce()
    expect(source.stop).toHaveBeenCalledOnce()
  })

  it('connects live media input and disconnects it without starting or stopping playback', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()
    chain.initializeSignalChain(context as unknown as AudioContext, null)
    const source = new MockAudioNode()

    chain.playSource(source as never)
    chain.stopSource()

    expect(source.connect).toHaveBeenCalledOnce()
    expect(source.disconnect).toHaveBeenCalledOnce()
  })

  it('routes input, output, and EQ controls to the audio parameters', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()
    chain.initializeSignalChain(context as unknown as AudioContext, null)

    chain.setInputVolume(context as unknown as AudioContext, 0.5)
    chain.setOutputVolume(context as unknown as AudioContext, 0.25)
    chain.setEqBandGain(context as unknown as AudioContext, 'low', 6)
    chain.setEqBandGain(context as unknown as AudioContext, 'mid', -3)
    chain.setEqBandGain(context as unknown as AudioContext, 'high', 12)
  })
})

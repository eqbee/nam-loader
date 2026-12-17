import { beforeEach, describe, expect, it } from 'vitest'
import {
  MockAudioContext,
  MockAudioBufferSourceNode,
  MockMediaStreamAudioSourceNode,
  MockAudioNode,
  installWebAudioMocks,
} from '@/test/mocks/webAudio'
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

  it('connects the powered signal route in amplifier, EQ, cabinet, and output order', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()
    const headNode = new MockAudioNode()
    const cabinetNode = new MockAudioNode()
    chain.initializeSignalChain(context as unknown as AudioContext, {
      headNode: headNode as never,
      cabinetNode: cabinetNode as never,
    })

    const inputGain = context.createGain.mock.results[0].value as MockAudioNode
    const outputGain = context.createGain.mock.results[1].value as MockAudioNode
    const preampFilter = context.createBiquadFilter.mock.results[0].value as MockAudioNode
    const postampFilter = context.createBiquadFilter.mock.results[1].value as MockAudioNode
    const lowEq = context.createBiquadFilter.mock.results[2].value as MockAudioNode
    const midEq = context.createBiquadFilter.mock.results[3].value as MockAudioNode
    const highEq = context.createBiquadFilter.mock.results[4].value as MockAudioNode
    const limiter = context.createDynamicsCompressor.mock.results[0].value as MockAudioNode

    expect(inputGain.connect).toHaveBeenCalledWith(preampFilter)
    expect(preampFilter.connect).toHaveBeenCalledWith(headNode)
    expect(headNode.connect).toHaveBeenCalledWith(lowEq)
    expect(lowEq.connect).toHaveBeenCalledWith(midEq)
    expect(midEq.connect).toHaveBeenCalledWith(highEq)
    expect(highEq.connect).toHaveBeenCalledWith(cabinetNode)
    expect(cabinetNode.connect).toHaveBeenCalledWith(postampFilter)
    expect(postampFilter.connect).toHaveBeenCalledWith(outputGain)
    expect(outputGain.connect).toHaveBeenCalledWith(limiter)
    expect(limiter.connect).toHaveBeenCalledWith(context.destination)
  })

  it('bypasses amplifier and EQ processing when no rig is configured', () => {
    const context = new MockAudioContext()
    const chain = new AudioSignalChain()

    chain.initializeSignalChain(context as unknown as AudioContext, null)

    const inputGain = context.createGain.mock.results[0].value as MockAudioNode
    const preampFilter = context.createBiquadFilter.mock.results[0].value as MockAudioNode
    const postampFilter = context.createBiquadFilter.mock.results[1].value as MockAudioNode
    const outputGain = context.createGain.mock.results[1].value as MockAudioNode
    const limiter = context.createDynamicsCompressor.mock.results[0].value as MockAudioNode

    expect(inputGain.connect).toHaveBeenCalledWith(preampFilter)
    expect(preampFilter.connect).toHaveBeenCalledWith(postampFilter)
    expect(postampFilter.connect).toHaveBeenCalledWith(outputGain)
    expect(outputGain.connect).toHaveBeenCalledWith(limiter)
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
    const source = new MockMediaStreamAudioSourceNode()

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

    const inputGain = context.createGain.mock.results[0].value as MockAudioNode
    const outputGain = context.createGain.mock.results[1].value as MockAudioNode
    const lowEq = context.createBiquadFilter.mock.results[2].value as MockAudioNode
    const midEq = context.createBiquadFilter.mock.results[3].value as MockAudioNode
    const highEq = context.createBiquadFilter.mock.results[4].value as MockAudioNode

    expect(inputGain.gain.setTargetAtTime).toHaveBeenCalledWith(0.5, 1, 0.02)
    expect(outputGain.gain.setTargetAtTime).toHaveBeenCalledWith(0.25, 1, 0.02)
    expect(lowEq.gain.setTargetAtTime).toHaveBeenCalledWith(6, 1, 0.015)
    expect(midEq.gain.setTargetAtTime).toHaveBeenCalledWith(-3, 1, 0.015)
    expect(highEq.gain.setTargetAtTime).toHaveBeenCalledWith(12, 1, 0.015)
  })
})

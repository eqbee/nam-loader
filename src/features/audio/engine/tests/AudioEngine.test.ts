import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MockAudioContext, installWebAudioMocks } from '@/test/mocks/webAudio'
import { mockMediaDevices } from '@/test/mocks/mediaDevices'

vi.mock('../AudioAmplifier', () => ({
  AudioAmplifier: {
    createAudioAmplifier: vi.fn(),
    loadAmpModel: vi.fn(),
    disposeAmplifier: vi.fn(),
  },
}))

import { AudioAmplifier } from '../AudioAmplifier'
import { AudioEngine } from '../AudioEngine'

describe('AudioEngine', () => {
  let context: MockAudioContext

  beforeEach(() => {
    context = installWebAudioMocks()
    mockMediaDevices()
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
    }))
    vi.mocked(AudioAmplifier.createAudioAmplifier).mockResolvedValue({
      headNode: {} as never,
      cabinetNode: {} as never,
    })
  })

  it('creates and initializes an engine', async () => {
    const engine = await AudioEngine.create()

    expect(AudioAmplifier.createAudioAmplifier).toHaveBeenCalledOnce()
    expect(engine.canChangeOutputDevices).toBe(true)
  })

  it('sets output device, volume, input volume, EQ, and amplifier model', async () => {
    const engine = await AudioEngine.create()

    await engine.setOutputDeviceId('speakers')
    engine.setInputVolume(0.5)
    engine.setOutputVolume(0.25)
    engine.setEqGain('low', 4)
    await engine.setAmpModel(2)

    expect(context.setSinkId).toHaveBeenCalledWith('speakers')
    expect(AudioAmplifier.loadAmpModel).toHaveBeenCalledWith(context, expect.anything(), 2)
  })

  it('plays and stops demo audio', async () => {
    const engine = await AudioEngine.create()

    await engine.playDemo('/demo.wav')
    await engine.stopDemoPlayback()
  })

  it('starts and ends live audio capture', async () => {
    const engine = await AudioEngine.create()

    await engine.startStream('interface-1')
    await engine.endStream()
  })

  it('disposes sources, amplifier resources, and the audio context', async () => {
    const engine = await AudioEngine.create()

    await engine.dispose()
    await engine.dispose()

    expect(AudioAmplifier.disposeAmplifier).toHaveBeenCalledOnce()
    expect(context.close).toHaveBeenCalledOnce()
  })
})

import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MockAudioContext, MockAudioNode } from '@/test/mocks/webAudio'
import { AmplifierModelId } from '../AudioAmpModel'

vi.mock('../AudioNamEngine', () => ({
  AudioNamEngine: {
    createNamNode: vi.fn(),
    loadNamModel: vi.fn(),
  },
}))

vi.mock('../AudioAmpCabinet', () => ({
  AudioAmpCabinet: {
    createCabinetNode: vi.fn(),
    loadCabinetModel: vi.fn(),
  },
}))

import { AudioNamEngine } from '../AudioNamEngine'
import { AudioAmpCabinet } from '../AudioAmpCabinet'
import { AudioAmplifier } from '../AudioAmplifier'

describe('AudioAmplifier', () => {
  beforeEach(() => {
    vi.mocked(AudioNamEngine.createNamNode).mockResolvedValue(new MockAudioNode() as never)
    vi.mocked(AudioAmpCabinet.createCabinetNode).mockResolvedValue(new MockAudioNode() as never)
  })

  it('creates a coordinated amplifier rig', async () => {
    const context = new MockAudioContext()

    const rig = await AudioAmplifier.createAudioAmplifier(context as unknown as AudioContext, AmplifierModelId.Plexi)

    expect(AudioNamEngine.createNamNode).toHaveBeenCalledWith(context, AmplifierModelId.Plexi)
    expect(AudioAmpCabinet.createCabinetNode).toHaveBeenCalledWith(context, AmplifierModelId.Plexi)
    expect(rig.headNode).toBeDefined()
    expect(rig.cabinetNode).toBeDefined()
  })

  it('loads the selected amplifier model into both components', async () => {
    const context = new MockAudioContext()
    const rig = {
      headNode: new MockAudioNode(),
      cabinetNode: new MockAudioNode(),
    }

    await AudioAmplifier.loadAmpModel(context as unknown as AudioContext, rig as never, AmplifierModelId.Orange)

    expect(AudioNamEngine.loadNamModel).toHaveBeenCalledWith(rig.headNode, AmplifierModelId.Orange)
    expect(AudioAmpCabinet.loadCabinetModel).toHaveBeenCalledWith(context, rig.cabinetNode, AmplifierModelId.Orange)
  })
})

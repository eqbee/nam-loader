import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MockAudioContext, MockAudioNode } from '@/test/mocks/webAudio'
import { AmplifierModelId } from '../AudioAmpModel'
import { AudioAmpCabinet } from '../AudioAmpCabinet'

describe('AudioAmpCabinet', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
  })

  it('loads a cabinet impulse response and assigns it to the convolver', async () => {
    const context = new MockAudioContext()
    const node = new MockAudioNode()
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      arrayBuffer: vi.fn().mockResolvedValue(new ArrayBuffer(8)),
    } as unknown as Response)

    await AudioAmpCabinet.loadCabinetModel(context as unknown as AudioContext, node as unknown as ConvolverNode, AmplifierModelId.Plexi)

    expect(fetch).toHaveBeenCalledOnce()
    expect(node.normalize).toBe(true)
    expect(context.decodeAudioData).toHaveBeenCalledOnce()
    expect(node.buffer).not.toBeNull()
  })

  it('uses an identity impulse response for clean mode', async () => {
    const context = new MockAudioContext()
    const node = new MockAudioNode()

    await AudioAmpCabinet.loadCabinetModel(context as unknown as AudioContext, node as unknown as ConvolverNode, AmplifierModelId.Clean)

    expect(context.createBuffer).toHaveBeenCalledWith(1, 1, 48000)
    expect(node.normalize).toBe(false)
    expect(node.buffer).not.toBeNull()
  })

  it('logs an error for failed cabinet responses', async () => {
    const context = new MockAudioContext()
    const node = new MockAudioNode()
    vi.mocked(fetch).mockResolvedValue({ ok: false, status: 404 } as Response)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await AudioAmpCabinet.loadCabinetModel(context as unknown as AudioContext, node as unknown as ConvolverNode, AmplifierModelId.Plexi)

    expect(errorSpy).toHaveBeenCalled()
  })

  it('disconnects and clears a cabinet node', () => {
    const node = new MockAudioNode()
    node.buffer = new MockAudioNode() as unknown as never

    AudioAmpCabinet.disposeCabinetNode(node as unknown as ConvolverNode)

    expect(node.disconnect).toHaveBeenCalledOnce()
    expect(node.buffer).toBeNull()
  })
})

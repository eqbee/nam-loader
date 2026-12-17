import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AmplifierModelId } from '../AudioAmpModel'

const namMocks = vi.hoisted(() => ({
  node: {
    loadModel: vi.fn(),
    unloadModel: vi.fn(),
    dispose: vi.fn(),
  },
  attach: vi.fn(),
}))

vi.mock('neural-amp-modeler-wasm/engine', () => ({
  NamEngine: {
    attach: namMocks.attach,
  },
}))

import { AudioNamEngine } from '../AudioNamEngine'

describe('AudioNamEngine', () => {
  beforeEach(() => {
    namMocks.attach.mockResolvedValue({
      createNode: vi.fn().mockResolvedValue(namMocks.node),
    })
    vi.stubGlobal('fetch', vi.fn())
  })

  it('creates a NAM node and loads the requested model', async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue('{}'),
    } as unknown as Response)

    await AudioNamEngine.createNamNode({} as AudioContext, AmplifierModelId.Plexi)

    expect(namMocks.attach).toHaveBeenCalledOnce()
    expect(namMocks.node.loadModel).toHaveBeenCalledWith('{}')
  })

  it('unloads the NAM model for clean mode', async () => {
    await AudioNamEngine.loadNamModel(namMocks.node as never, AmplifierModelId.Clean)

    expect(namMocks.node.unloadModel).toHaveBeenCalledOnce()
  })

  it('logs model loading failures', async () => {
    vi.mocked(fetch).mockResolvedValue({ ok: false, status: 500 } as Response)
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => undefined)

    await AudioNamEngine.loadNamModel(namMocks.node as never, AmplifierModelId.Orange)

    expect(errorSpy).toHaveBeenCalled()
  })

  it('disposes the NAM node', async () => {
    await AudioNamEngine.disposeNamNode(namMocks.node as never)

    expect(namMocks.node.dispose).toHaveBeenCalledOnce()
  })
})

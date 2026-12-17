import { vi } from 'vitest'

export const mockNamNode = {
  loadModel: vi.fn().mockResolvedValue(undefined),
  unloadModel: vi.fn().mockResolvedValue(undefined),
  dispose: vi.fn().mockResolvedValue(undefined),
  connect: vi.fn().mockReturnThis(),
  disconnect: vi.fn(),
}

export const mockNamEngine = {
  createNode: vi.fn().mockResolvedValue(mockNamNode),
}

export function installNamMock() {
  vi.mock('neural-amp-modeler-wasm/engine', () => ({
    NamEngine: {
      attach: vi.fn().mockResolvedValue(mockNamEngine),
    },
  }))
}

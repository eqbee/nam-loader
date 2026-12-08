import { NamEngine, type NamNode } from "neural-amp-modeler-wasm/engine"

export const DEFAULT_NAM_PRESET_ID = -1

export const NAM_PRESET_OPTIONS = [
  { label: 'Clean', value: DEFAULT_NAM_PRESET_ID },
  { label: 'Plexi', value: 1 },
  { label: 'AC30', value: 2 },
  { label: 'Twin Reverb', value: 3 },
  { label: 'JC-120', value: 4 },
  { label: '5150', value: 5 },
]

const NAM_PRESET_MAP = new Map<number, string>([
  [1, 'src/assets/nam/plexi.nam'],
  [2, 'src/assets/nam/ac-30.nam'],
  [3, 'src/assets/nam/twin-reverb.nam'],
  [4, 'src/assets/nam/jc-120.nam'],
  [5, 'src/assets/nam/5150.nam'],
])


export class AudioNamEngine {
  static async createNamNode(context: AudioContext, modelId?: number): Promise<NamNode> {
    const engine = await NamEngine.attach(context)
    const namNode: NamNode = await engine.createNode()
    if (modelId) {
      await AudioNamEngine.loadNamModel(namNode, modelId)
    }

    return namNode
  }
  static async loadNamModel(namNode: NamNode, modelId: number) {
    // Default (Clean) is playback with no model loaded
    if (modelId === DEFAULT_NAM_PRESET_ID) {
      await namNode.unloadModel()
      return
    }

    const namUrl = NAM_PRESET_MAP.get(modelId);
    if (!namUrl) {
      // Keep existing nam model loaded
      return
    }

    try {
      const response = await fetch(namUrl)
      const modelJson = await response.text()
      await namNode.loadModel(modelJson)
    } catch (err) {
      console.error('Error loading nam model', err instanceof Error ? err.message : 'no additional info')
    }
  }
  static async disposeNamNode(namNode: NamNode) {
    await namNode?.dispose()
  }
}
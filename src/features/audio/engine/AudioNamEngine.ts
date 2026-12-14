import { NamEngine, type NamNode } from "neural-amp-modeler-wasm/engine"
import ac30Url from '../../../assets/nam/ac-30.nam?url'
import fender5150Url from '../../../assets/nam/5150.nam?url'
import jc120Url from '../../../assets/nam/jc-120.nam?url'
import plexiUrl from '../../../assets/nam/plexi.nam?url'
import twinReverbUrl from '../../../assets/nam/twin-reverb.nam?url'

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
  [1, plexiUrl],
  [2, ac30Url],
  [3, twinReverbUrl],
  [4, jc120Url],
  [5, fender5150Url],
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
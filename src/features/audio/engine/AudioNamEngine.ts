import { NamEngine, type NamNode } from "neural-amp-modeler-wasm/engine"

export const NAM_PRESET_OPTIONS = [
  { label: 'Plexi', value: 1 },
  { label: 'AC30', value: 2 },
  { label: 'Twin Reverb', value: 3 },
  { label: 'JC-120', value: 4 },
  { label: '5150', value: 5 },
]

export const DEFAULT_NAM_PRESET_ID = 1

const NAM_PRESET_MAP = new Map<number, string>([
  [1, 'src/assets/nam/plexi.nam'],
  [2, 'src/assets/nam/ac-30.nam'],
  [3, 'src/assets/nam/twin-reverb.nam'],
  [4, 'src/assets/nam/jc-120.nam'],
  [5, 'src/assets/nam/5150.nam'],
])


export class AudioNamEngine {
  static async createNamNode(context: AudioContext): Promise<NamNode> {
    const engine = await NamEngine.attach(context)
    const namNode: NamNode = await engine.createNode()

    return namNode
  }
  static async loadNamModel(namNode: NamNode, modelId: number) {
    const namUrl = NAM_PRESET_MAP.get(modelId);
    if (!namUrl) {
      // TODO show error
      return
    }
    const response = await fetch(namUrl)
    const modelJson = await response.text()

    await namNode.loadModel(modelJson)
  }
  static async toggleNamNode(namNode: NamNode, enabled: boolean, modelId?: number) {
    if (!enabled) {
      await namNode.unloadModel()
      return
    }
    
    if (modelId) {
      await this.loadNamModel(namNode, modelId)
    }
  }
}
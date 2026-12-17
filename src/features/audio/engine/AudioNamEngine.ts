import { NamEngine, type NamNode } from "neural-amp-modeler-wasm/engine"
import peavey5150Url from '../../../assets/amps/5150/5150-amp.nam?url'
import customDeluxeUrl from '../../../assets/amps/custom-deluxe/custom-deluxe-amp.nam?url'
import orangeUrl from '../../../assets/amps/orange/orange-amp.nam?url'
import plexiUrl from '../../../assets/amps/plexi/plexi-amp.nam?url'
import princetonUrl from '../../../assets/amps/princeton/princeton-amp.nam?url'
import { AmplifierModelId, DEFAULT_AMP_PRESET_ID } from "./AudioAmpModel"

const NAM_PRESET_MAP = new Map<number, string>([
  [AmplifierModelId.Plexi, plexiUrl],
  [AmplifierModelId.Orange, orangeUrl],
  [AmplifierModelId.CustomDeluxe, customDeluxeUrl],
  [AmplifierModelId.Princeton, princetonUrl],
  [AmplifierModelId.Peavey5150, peavey5150Url],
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
    if (!namNode) return

    // Default (Clean) is playback with no model loaded
    if (modelId === DEFAULT_AMP_PRESET_ID) {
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
      if (!response.ok) {
        throw new Error(`Failed to load nam: ${response.status}`)
      }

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
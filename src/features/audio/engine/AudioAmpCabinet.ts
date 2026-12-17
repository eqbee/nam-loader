import peavey5150Url from '../../../assets/amps/5150/5150-ir.wav'
import customDeluxeUrl from '../../../assets/amps/custom-deluxe/custom-deluxe-ir.wav'
import orangeUrl from '../../../assets/amps/orange/orange-ir.wav'
import plexiUrl from '../../../assets/amps/plexi/plexi-ir.wav'
import princetonUrl from '../../../assets/amps/princeton/princeton-ir.wav'
import { AmplifierModelId, DEFAULT_AMP_PRESET_ID } from './AudioAmpModel'

const IR_PRESET_MAP = new Map<number, string>([
  [AmplifierModelId.Plexi, plexiUrl],
  [AmplifierModelId.Orange, orangeUrl],
  [AmplifierModelId.CustomDeluxe, customDeluxeUrl],
  [AmplifierModelId.Princeton, princetonUrl],
  [AmplifierModelId.Peavey5150, peavey5150Url],
])

export class AudioAmpCabinet {
  static async createCabinetNode(context: AudioContext, ampModelId?: AmplifierModelId): Promise<ConvolverNode> {
    const cabNode = await context.createConvolver()
    // Cab must to loaded regardless to set IR for Convolver (either to color sound or pass-through)
    await AudioAmpCabinet.loadCabinetModel(context, cabNode, ampModelId ?? DEFAULT_AMP_PRESET_ID)
    return cabNode
  }
  static async loadCabinetModel(context: AudioContext, node: ConvolverNode, ampModelId: AmplifierModelId) {
    if (!node) return

    // Default (Clean) is playback with no model loaded (pass-through)
    if (ampModelId === DEFAULT_AMP_PRESET_ID || !ampModelId) {
      AudioAmpCabinet.loadPassThroughCabinetModel(context, node)
      return
    }
    const irUrl = IR_PRESET_MAP.get(ampModelId)
    if (!irUrl) {
      // Load pass-through cab
      AudioAmpCabinet.loadPassThroughCabinetModel(context, node)
      return
    }

    try {
      const response = await fetch(irUrl)
      if (!response.ok) {
        throw new Error(`Failed to load ir: ${response.status}`)
      }

      const buffer = await response.arrayBuffer()
      node.normalize = true
      node.buffer = await context.decodeAudioData(buffer)
    } catch (err) {
      console.error('Error loading ir model', err instanceof Error ? err.message : 'no additional info')
    }
  }
  static async loadPassThroughCabinetModel(context: AudioContext, node: ConvolverNode) {
    // Use an "identity IR" so that the audio can pass through the ConvolverNode unchanged
    try {
      const identityIr = context.createBuffer(1, 1, context.sampleRate)
      identityIr.getChannelData(0)[0] = 1
      node.normalize = false
      node.buffer = identityIr
    } catch (err) {
      console.error('Error loading pass-through ir model', err instanceof Error ? err.message : 'no additional info')
    }
  }

  static disposeCabinetNode(node: ConvolverNode) {
    if (node) {
      node.disconnect()
      node.buffer = null
    }
  }
}
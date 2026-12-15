import type { NamNode } from "neural-amp-modeler-wasm/engine";
import { AudioNamEngine } from "./AudioNamEngine";
import { AudioAmpCabinet } from "./AudioAmpCabinet";
import type { AmplifierModelId } from "./AudioAmpModel";

export interface AudioAmplifierRig {
  headNode: NamNode
  cabinetNode: ConvolverNode
}

export class AudioAmplifier {
  static async createAudioAmplifier(context: AudioContext, modelId?: AmplifierModelId): Promise<AudioAmplifierRig> {
    const headNode = await AudioNamEngine.createNamNode(context, modelId)
    const cabinetNode = await AudioAmpCabinet.createCabinetNode(context, modelId)
    return {
      headNode,
      cabinetNode
    }
  }
  static async loadAmpModel(context: AudioContext, rig: AudioAmplifierRig, modelId: AmplifierModelId) {
    await AudioNamEngine.loadNamModel(rig.headNode, modelId)
    await AudioAmpCabinet.loadCabinetModel(context, rig.cabinetNode, modelId)
  }
  static async disposeAmplifier(rig: AudioAmplifierRig) {
    await rig?.headNode?.dispose()
    await rig?.cabinetNode?.disconnect()
  }
}
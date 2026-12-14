import { Label } from "@/components/ui/label"
import { useState } from "react"
import { DemoControls } from "./DemoControls"
import { LiveAudioControls } from "./LiveAudioControls"
import { AudioVolume, DEFAULT_INPUT_VOLUME_DB, INPUT_MAX_VOLUME_DB, INPUT_MIN_VOLUME_DB, INPUT_VOLUME_STEP_DB } from "../engine/AudioVolume"
import { useAudioConsole } from "../AudioConsoleContext"
import { type AudioInputMode } from "../engine/AudioSource"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/components/ui/toast"

export type InputPanelProps = {
  inputMode: AudioInputMode
}

export function InputPanel({ inputMode }: InputPanelProps) {
  const { isPending, getAudioEngine } = useAudioConsole()
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_INPUT_VOLUME_DB)

  async function setVolume(volumeDb: number) {
    setCurrentVolumeDb(volumeDb)

    // consider the min volume as muted
    const linearGainVolume = volumeDb === INPUT_MIN_VOLUME_DB ? 0 : AudioVolume.getLinearGain(volumeDb)

    try {
      const engine = await getAudioEngine()
      engine?.setInputVolume(linearGainVolume)
    } catch (err) {
      toast.add({
        type: "error",
        description: "Error changing input volume.",
        priority: "high",
      })
      console.error('Error changing input volume:', err instanceof Error ? err.message : 'no additional info.')
      setCurrentVolumeDb(DEFAULT_INPUT_VOLUME_DB)
    }
  }

  return (
    <>
      <div className="flex flex-col">
        {inputMode === 'demo' ? (
          <DemoControls></DemoControls>
        ) : (
          <LiveAudioControls></LiveAudioControls>
        )}
      </div>
      <div className="grid gap-2">
        <Label htmlFor="input-volume">Input level</Label>
        <Slider
          id="input-volume"
          disabled={isPending}
          value={currentVolumeDb}
          onValueChange={(volumeDb) => setVolume(volumeDb as number)}
          min={INPUT_MIN_VOLUME_DB}
          max={INPUT_MAX_VOLUME_DB}
          step={INPUT_VOLUME_STEP_DB}
        ></Slider>
      </div>
    </>
  )
}
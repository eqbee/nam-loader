import { Label } from "@/components/ui/label"
import { useState } from "react"
import { DemoControls } from "./DemoControls"
import { LiveAudioControls } from "./LiveAudioControls"
import { AudioVolume, DEFAULT_INPUT_VOLUME_DB, INPUT_MAX_VOLUME_DB, INPUT_MIN_VOLUME_DB, INPUT_VOLUME_STEP_DB } from "../engine/AudioVolume"
import { useAudioConsole } from "../AudioConsoleContext"
import { Switch } from "@/components/ui/switch"
import { type AudioInputMode, DEFAULT_INPUT_MODE } from "../engine/AudioSource"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/components/ui/toast"
import type { AudioEngine } from "../engine/AudioEngine"

export function InputPanel() {
  const { isPending, getAudioEngine } = useAudioConsole()

  const [selectedInputMode, changeSelectedInputMode] = useState<AudioInputMode>(DEFAULT_INPUT_MODE)
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_INPUT_VOLUME_DB)
  const [isDemoModeEnabled, setIsDemoModeEnabled] = useState(false)


  async function onInputSourceValueChange(value: AudioInputMode) {
    changeSelectedInputMode(value)
    let engine: AudioEngine | null = null

    try {
      engine = await getAudioEngine()
    } catch (err) {
      toast.add({
        type: "error",
        description: `Error changing to ${value} mode.`,
        priority: "high",
      })
      console.error(`Error changing to ${value} mode:`, err instanceof Error ? err.message : 'no additional info.')
    }

    // Only need to end any existing playback if the engine already exists
    if (engine) {
      // Kill any existing live audio
      if (value === 'demo') {
        engine.endStream()
      }
      // Kill any existing demo playback
      if (value === 'live') {
        engine.stopDemoPlayback()
      }
    }

  }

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

  function toggleDemoMode(isEnabled: boolean) {
    setIsDemoModeEnabled(isEnabled)
    onInputSourceValueChange(isEnabled ? 'demo' : 'live')
  }

  return (
    <>
      <div className="flex flex-col">
        <div className="flex flex-row space-x-2">
          <Switch id="power-switch" checked={isDemoModeEnabled} onCheckedChange={(checked) => toggleDemoMode(checked)} disabled={isPending}></Switch>
          <Label htmlFor="power-switch">Demo mode</Label>
        </div>
        {selectedInputMode === 'demo' ? (
          <DemoControls></DemoControls>
        ) : (
          <LiveAudioControls></LiveAudioControls>
        )}
      </div>
      <Label htmlFor="input-volume">Input volume</Label>
      <Slider
        id="input-volume"
        disabled={isPending}
        value={currentVolumeDb}
        onValueChange={(volumeDb) => setVolume(volumeDb as number)}
        min={INPUT_MIN_VOLUME_DB}
        max={INPUT_MAX_VOLUME_DB}
        step={INPUT_VOLUME_STEP_DB}
      ></Slider>
    </>
  )
}
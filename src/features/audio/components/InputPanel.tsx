import { Label } from "@/components/ui/label"
import { RadioGroupItem } from "@/components/ui/radio-group"
import { RadioGroup } from "@base-ui/react"
import { useState } from "react"
import { DemoControls } from "./DemoControls"
import { LiveAudioControls } from "./LiveAudioControls"
import { useAudioPermissions, type MicrophonePermissionStatus } from "../hooks/useAudioPermissions"
import { Slider } from "@/components/ui/slider"
import { DEFAULT_INPUT_VOLUME_DB, INPUT_MAX_VOLUME_DB, INPUT_MIN_VOLUME_DB, INPUT_VOLUME_STEP_DB } from "../engine/AudioVolume"

type AudioInputId = 'demo' | 'live'

interface AudioInput {
  label: string
  id: AudioInputId
}

const DEFAULT_INPUT_SOURCE: AudioInput = { id: 'demo', label: 'Demo Loop' }

const INPUT_SOURCES: AudioInput[] = [
  DEFAULT_INPUT_SOURCE,
  { id: 'live', label: 'Live Audio' }
]

type InputPanelProps = {
  inputDevices: MediaDeviceInfo[] | null
  isLoadingInputDevices: boolean
  onRefreshInputDevices: () => void
  onPlayDemoLoop: (demoUrl: string, finishPlayback: () => void) => Promise<void>,
  onStopDemoLoop: () => void
  onStartAudioStream: (deviceId: string | null) => Promise<void>
  onEndAudioStream: () => void
  onSetAudioStreamDeviceId: (deviceId: string | null) => Promise<void>
  onInputVolumeChange: (volume: number) => void
}


export function InputPanel({
  inputDevices,
  isLoadingInputDevices,
  onRefreshInputDevices,
  onPlayDemoLoop,
  onStopDemoLoop,
  onStartAudioStream,
  onEndAudioStream,
  onSetAudioStreamDeviceId,
  onInputVolumeChange
}: InputPanelProps) {
  const [selectedInputId, changeSelectedInputId] = useState<AudioInputId>(DEFAULT_INPUT_SOURCE.id)
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_INPUT_VOLUME_DB)
  const { microphonePermissionStatus, queryMicrophonePermission, error } = useAudioPermissions()

  function evaluateMicrophonePermissionStatus(status: MicrophonePermissionStatus | null) {
    if (!status) {
      return
    }
    if (status === 'granted') {
      onRefreshInputDevices()
      onStartAudioStream(null) // start with default input device
    }
  }

  async function onInputSourceValueChange(value: AudioInputId) {
    changeSelectedInputId(value)

    // Kill any existing live audio
    // TODO - consider stopping listening for mic permission status changes
    if (value === 'demo') {
      onEndAudioStream()
    }

    // Kill any existing demo playback and fetch current microphone permission status
    if (value === 'live') {
      onStopDemoLoop()
      const currentMicrophonePermissionStatus = await queryMicrophonePermission()
      evaluateMicrophonePermissionStatus(currentMicrophonePermissionStatus)
    }
  }

  function setVolume(volumeDb: number) {
    setCurrentVolumeDb(volumeDb)
    onInputVolumeChange(volumeDb)
  }

  return (
    <>
      <div className="flex flex-col">
        <RadioGroup value={selectedInputId} onValueChange={(value) => onInputSourceValueChange(value)} className="w-fit">
          {INPUT_SOURCES.map(source => {
            const inputId = `input-source-${source.id}`
            return (
              <div key={source.id} className="flex items-center gap-3 pb-2">
                <RadioGroupItem value={source.id} id={inputId} />
                <Label htmlFor={inputId}>{source.label}</Label>
              </div>
            )
          })}
        </RadioGroup>
        {selectedInputId === 'demo' ? (
          <DemoControls onPlayDemoLoop={(demoUrl, finishPlayback) => onPlayDemoLoop(demoUrl, finishPlayback)} onStopDemoLoop={onStopDemoLoop}></DemoControls>
        ) : (
          <LiveAudioControls
            microphonePermissionStatus={microphonePermissionStatus}
            inputDevices={inputDevices}
            isLoadingInputDevices={isLoadingInputDevices}
            onRefreshInputDevices={onRefreshInputDevices}
            onStartAudioStream={(deviceId) => onStartAudioStream(deviceId)}
            // onEndAudioStream={onEndAudioStream}
            onSetAudioStreamDeviceId={(deviceId) => onSetAudioStreamDeviceId(deviceId)}
          ></LiveAudioControls>
        )}
      </div>
      <Label htmlFor="input-volume">Input volume</Label>
      <Slider
        id="input-volume"
        onValueChange={(value) => setVolume(value as number)}
        value={currentVolumeDb}
        min={INPUT_MIN_VOLUME_DB}
        max={INPUT_MAX_VOLUME_DB}
        step={INPUT_VOLUME_STEP_DB}
      />
      {error && (
        <div>Error: {error}</div>
      )}
    </>
  )
}
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { useState } from "react"
import { DEFAULT_OUTPUT_VOLUME_DB, OUTPUT_MIN_VOLUME_DB, OUTPUT_MAX_VOLUME_DB, OUTPUT_VOLUME_STEP_DB } from "../engine/AudioVolume"
import { Label } from "@/components/ui/label"

type OutputPanelProps = {
  canSelectOutputDevices: boolean | undefined
  outputDevices: MediaDeviceInfo[] | null
  isLoadingOutputDevices: boolean
  onOutputVolumeChange: (volume: number) => void
  onMuteOutputVolume: () => void
  onSetAudioOutputDeviceId: (deviceId: string | null) => void
}

export function OutputPanel({ canSelectOutputDevices, outputDevices, isLoadingOutputDevices, onOutputVolumeChange, onMuteOutputVolume, onSetAudioOutputDeviceId }: OutputPanelProps) {
  const [isMuted, setIsMuted] = useState(false)
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_OUTPUT_VOLUME_DB)
  const [selectedOutput, setSelectedOutput] = useState<string | null>(null)
  const outputDeviceItems = outputDevices?.map(device => ({ label: device.label, value: device.deviceId })) ?? []

  function toggleMute() {
    if (isMuted) {
      onOutputVolumeChange(currentVolumeDb)
    } else {
      onMuteOutputVolume()
    }
    setIsMuted(!isMuted)
  }
  function setVolume(volumeDb: number) {
    setCurrentVolumeDb(volumeDb)
    onOutputVolumeChange(volumeDb)
  }
  function setOutput(deviceId: string | null) {
    setSelectedOutput(deviceId)
    onSetAudioOutputDeviceId(deviceId)
  }

  return (
    <>
      <Button onClick={toggleMute}>{isMuted ? 'Unmute' : 'Mute'}</Button>
      <Label htmlFor="output-volume">Output volume</Label>
      <Slider
        id="output-volume"
        disabled={isMuted}
        value={currentVolumeDb}
        onValueChange={(value) => setVolume(value as number)}
        min={OUTPUT_MIN_VOLUME_DB}
        max={OUTPUT_MAX_VOLUME_DB}
        step={OUTPUT_VOLUME_STEP_DB}
      />
      {(canSelectOutputDevices && outputDeviceItems?.length > 0) && (
        <div>
          <Select items={outputDeviceItems} value={selectedOutput} onValueChange={(value: string | null) => setOutput(value)} disabled={isLoadingOutputDevices}>
            <SelectTrigger>
              <SelectValue placeholder="Output device" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {outputDeviceItems?.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      )}
    </>
  )
}
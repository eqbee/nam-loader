import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useEffect, useRef, useState } from "react"
import { DEFAULT_OUTPUT_VOLUME_DB, OUTPUT_MIN_VOLUME_DB, OUTPUT_MAX_VOLUME_DB, OUTPUT_VOLUME_STEP_DB, AudioVolume } from "../engine/AudioVolume"
import { Label } from "@/components/ui/label"
import { useAudioConsole } from "../AudioConsoleContext"
import { useAudioDevices } from "../hooks/useAudioDevices"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/components/ui/toast"

export function OutputPanel() {
  const { isPending, getAudioEngine, canChangeOutputDevices } = useAudioConsole()
  const { outputDevices, refreshDevices, isLoadingAudioDevices } = useAudioDevices()
  const outputDeviceItems = outputDevices?.map(device => ({ label: device.label, value: device.deviceId })) ?? []
  const hasRefreshedDevices = useRef(false)

  const [isMuted, setIsMuted] = useState(false)
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_OUTPUT_VOLUME_DB)
  const [selectedOutput, setSelectedOutput] = useState<string | null>(null)

  // if user can change output devices, get the list of options
  useEffect(() => {
    if (canChangeOutputDevices && !hasRefreshedDevices.current) {
      hasRefreshedDevices.current = true
      void refreshDevices()
    }
  }, [canChangeOutputDevices, refreshDevices])

  function toggleMute() {
    sendVolumeToEngine(isMuted ? currentVolumeDb : OUTPUT_MIN_VOLUME_DB)
    setIsMuted(!isMuted)
  }
  function setVolume(volumeDb: number) {
    setCurrentVolumeDb(volumeDb)
    sendVolumeToEngine(volumeDb)
  }

  async function sendVolumeToEngine(volumeDb: number) {
    // consider the min volume as muted
    const linearGainVolume = volumeDb === OUTPUT_MIN_VOLUME_DB ? 0 : AudioVolume.getLinearGain(volumeDb)

    try {
      const engine = await getAudioEngine()
      engine?.setOutputVolume(linearGainVolume)
    } catch (err) {
      // user-facing error message
      toast.add({
        type: "error",
        description: "Error changing output volume.",
        priority: "high",
      })
      console.error('Error setting output volume:', err instanceof Error ? err.message : 'no additional info')
    }
  }

  async function setOutput(deviceId: string | null) {
    const currentDeviceId = selectedOutput
    try {
      setSelectedOutput(deviceId)
      const engine = await getAudioEngine()
      await engine?.setOutputDeviceId(deviceId)

    } catch (err) {
      toast.add({
        type: "error",
        description: "Error changing output device.",
        priority: "high",
      })
      console.error('Error setting output device:', err instanceof Error ? err.message : 'no additional info')
      setSelectedOutput(currentDeviceId)
    }
  }

  return (
    <>
      <Button onClick={toggleMute} disabled={isPending}>{isMuted ? 'Unmute' : 'Mute'}</Button>
      <Label htmlFor="output-volume">Output volume</Label>
      <Slider
        id="output-volume"
        disabled={isMuted || isPending}
        value={currentVolumeDb}
        onValueChange={(volumeDb) => setVolume(volumeDb as number)}
        min={OUTPUT_MIN_VOLUME_DB}
        max={OUTPUT_MAX_VOLUME_DB}
        step={OUTPUT_VOLUME_STEP_DB}
      ></Slider>
      {(canChangeOutputDevices && outputDeviceItems?.length > 0) && (
        <div>
          <Select items={outputDeviceItems} value={selectedOutput} onValueChange={(value: string | null) => setOutput(value)} disabled={isPending || isLoadingAudioDevices}>
            <SelectTrigger>
              <SelectValue placeholder="Output device" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {outputDeviceItems?.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label ?? 'Output device'}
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
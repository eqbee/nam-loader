import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useState } from "react"
import { DEFAULT_OUTPUT_VOLUME_DB, OUTPUT_MIN_VOLUME_DB, OUTPUT_MAX_VOLUME_DB, OUTPUT_VOLUME_STEP_DB, AudioVolume } from "../engine/AudioVolume"
import { Label } from "@/components/ui/label"
import { useAudioConsole } from "../AudioConsoleContext"
import { DEFAULT_AUDIO_DEVICE_ID } from "../hooks/useAudioDevices"
import { Slider } from "@/components/ui/slider"
import { toast } from "@/components/ui/toast"
import { VolumeXIcon, Volume1Icon, Volume2Icon } from "lucide-react"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export type OutputPanelProps = {
  canChangeOutputDevices: boolean
}

export function OutputPanel({ canChangeOutputDevices }: OutputPanelProps) {
  const { isPending, getAudioEngine, outputDevices, isLoadingAudioDevices, microphonePermissionStatus } = useAudioConsole()
  const outputDeviceItems = outputDevices?.map(device => ({ label: device.label, value: device.deviceId })) ?? []

  const [isMuted, setIsMuted] = useState(false)
  const [currentVolumeDb, setCurrentVolumeDb] = useState<number>(DEFAULT_OUTPUT_VOLUME_DB)
  const [selectedOutput, setSelectedOutput] = useState<string | null>(DEFAULT_AUDIO_DEVICE_ID)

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
      <div className="grid gap-2">
        <Label htmlFor="output-volume">Master volume</Label>
        <div className="flex flex-row gap-2 items-center">
          <div>
            <Tooltip>
              <TooltipTrigger render={
                <Button variant="ghost" size="icon-lg" onClick={toggleMute} disabled={isPending}>
                  {isMuted ? (<VolumeXIcon />) : (<Volume1Icon />)}
                </Button>
              } />
              <TooltipContent side="bottom">
                <p>{isMuted ? 'Unmute' : 'Mute'}</p>
              </TooltipContent>
            </Tooltip>
          </div>

          <Slider
            id="output-volume"
            disabled={isMuted || isPending}
            value={currentVolumeDb}
            onValueChange={(volumeDb) => setVolume(volumeDb as number)}
            min={OUTPUT_MIN_VOLUME_DB}
            max={OUTPUT_MAX_VOLUME_DB}
            step={OUTPUT_VOLUME_STEP_DB}
          ></Slider>
          <Volume2Icon />
        </div>
      </div>
      <div>
        <Tooltip disabled={outputDeviceItems?.length > 0}>
          <TooltipTrigger className="w-full">
            <div className="flex flex-col gap-2">
              <Label htmlFor="output-select">Output device</Label>
              <Select
                id="output-select"
                items={outputDeviceItems}
                value={selectedOutput}
                onValueChange={(value: string | null) => setOutput(value)}
                disabled={isPending || isLoadingAudioDevices || outputDeviceItems?.length <= 0 && !canChangeOutputDevices}>
                <SelectTrigger className="w-full">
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
          </TooltipTrigger>
          <TooltipContent>
            <p>
              {microphonePermissionStatus !== 'granted' ? 'Mic access is required for Output device selection.' : (
                outputDeviceItems?.length <= 0 ? 'No output devices available.' : null
              )}
            </p>
          </TooltipContent>
        </Tooltip>
      </div>
    </>
  )
}
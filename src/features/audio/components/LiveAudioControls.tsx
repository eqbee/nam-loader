import { useState } from "react"
import type { MicrophonePermissionStatus } from "../hooks/useAudioPermissions"
import { SelectContent, Select, SelectTrigger, SelectValue, SelectGroup, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"

type LiveAudioControlsProps = {
  microphonePermissionStatus: MicrophonePermissionStatus | null
  inputDevices: MediaDeviceInfo[] | null
  isLoadingInputDevices: boolean
  onRefreshInputDevices: () => void
  onStartAudioStream: (deviceId: string | null) => Promise<void>
  // onEndAudioStream: () => void
  onSetAudioStreamDeviceId: (deviceId: string | null) => void
}

export function LiveAudioControls({
  microphonePermissionStatus,
  inputDevices,
  isLoadingInputDevices,
  onRefreshInputDevices,
  onStartAudioStream,
  // onEndAudioStream,
  onSetAudioStreamDeviceId,
}: LiveAudioControlsProps) {
  const [selectedInput, setSelectedInput] = useState<string | null>(null)
  const inputDeviceItems = inputDevices?.map(device => ({ label: device.label, value: device.deviceId })) ?? []

  function setInput(deviceId: string | null) {
    setSelectedInput(deviceId)
    onSetAudioStreamDeviceId(deviceId)
  }

  async function requestMicrophoneAccess() {
    await onStartAudioStream(selectedInput)
    onRefreshInputDevices()
  }

  return (
    <>
      <div>Status: {microphonePermissionStatus}</div>
      {microphonePermissionStatus !== 'granted' && (
        <div>
          <div>Microphone access is required for live audio</div>
          {(microphonePermissionStatus === 'prompt' || microphonePermissionStatus === 'unknown') && (
            <Button onClick={requestMicrophoneAccess}>Request access</Button>
          )}
          {microphonePermissionStatus === 'denied' && (
            <div>Please enable access through your browser.</div>
          )}
          {microphonePermissionStatus === 'unsupported' && (
            <div>This browser does not support microphone access.</div>
          )}
        </div>
      )}
      <div>
        <Select items={inputDeviceItems} value={selectedInput} onValueChange={(value: string | null) => setInput(value)} disabled={inputDeviceItems?.length === 0 || isLoadingInputDevices}>
          <SelectTrigger>
            <SelectValue placeholder="Input device" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {inputDeviceItems?.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </>
  )
}
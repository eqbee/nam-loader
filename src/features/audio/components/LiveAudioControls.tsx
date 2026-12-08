import { useEffect, useState } from "react"
import { useAudioPermissions } from "../hooks/useAudioPermissions"
import { SelectContent, Select, SelectTrigger, SelectValue, SelectGroup, SelectItem } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { useAudioDevices } from "../hooks/useAudioDevices"
import { useAudioConsole } from "../AudioConsoleContext"
import { toast } from "@/components/ui/toast"
import type { AudioEngine } from "../engine/AudioEngine"

export function LiveAudioControls() {
  const { isPending, getAudioEngine } = useAudioConsole()
  const [selectedInput, setSelectedInput] = useState<string | null>(null)
  const { microphonePermissionStatus, queryMicrophonePermission, microphonePermissionError } = useAudioPermissions()
  const { inputDevices, refreshDevices, isLoadingAudioDevices } = useAudioDevices()
  const inputDeviceItems = inputDevices?.map(device => ({ label: device.label, value: device.deviceId })) ?? []

  // Fetch permission status on mount
  useEffect(() => {
    let isActive = true

    async function checkPermission() {
      const permissionStatus = await queryMicrophonePermission()
      if (isActive && permissionStatus === 'granted') {
        await refreshDevices()
      }
    }

    void checkPermission()
    return () => {
      isActive = false
    }
  }, [queryMicrophonePermission, refreshDevices])

  async function setInput(deviceId: string | null) {
    setSelectedInput(deviceId)
    let engine: AudioEngine | null

    try {
      engine = await getAudioEngine()
    } catch (err) {
      // error already handled within initializeEngine.
      console.error('Error initializing engine while setting input source:', err instanceof Error ? err.message : 'no additional info')
      return err // throw error and don't proceed any further
    }

    try {
      await engine?.startStream(deviceId)
    } catch (err) {
      toast.add({
        type: "error",
        description: "Error setting input source.",
        priority: "high",
      })
      console.error('Error setting input source:', err instanceof Error ? err.message : 'no additional info')
    }
  }

  async function requestMicrophoneAccess() {
    let engine: AudioEngine | null
    try {
      engine = await getAudioEngine()
    } catch (err) {
      // error already handled within initializeEngine.
      console.error('Error initializing engine while requesting mic access:', err instanceof Error ? err.message : 'no additional info')
      return // don't proceed any further
    }

    try {
      await engine?.startStream(selectedInput)
    } catch (err) {
      toast.add({
        type: "error",
        description: "Error requesting mic access.",
        priority: "high",
      })
      console.error('Error requesting mic access (by starting live audio stream):', err instanceof Error ? err.message : 'no additional info')
    }
    queryMicrophonePermission()
    refreshDevices()
  }

  return (
    <>
      {microphonePermissionStatus && microphonePermissionStatus !== 'granted' && (
        <div>
          <div>Microphone access is required for live audio</div>
          {(['prompt', 'unknown', 'unsupported'].includes(microphonePermissionStatus)) && (
            <Button onClick={requestMicrophoneAccess}>Request access</Button>
          )}
          {microphonePermissionStatus === 'denied' && (
            <div>Please enable access through your browser.</div>
          )}
          {microphonePermissionStatus === 'unsupported' && (
            <div>This browser does not support checking microphone access. You can still try to request access.</div>
          )}
          {microphonePermissionError && (
            <div>Error fetching microphone permission.</div>
          )}
        </div>
      )}
      {/* TODO - a "Play/stop" button so user manually starts/stops the stream. That will require some changes to the logic in this component */}
      <div>
        <Select items={inputDeviceItems} value={selectedInput} onValueChange={(value: string | null) => setInput(value)} disabled={isLoadingAudioDevices || isPending || inputDeviceItems?.length === 0}>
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
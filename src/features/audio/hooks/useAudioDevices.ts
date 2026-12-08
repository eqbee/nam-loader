import { useCallback, useState } from "react";

export function useAudioDevices() {
  const [inputDevices, setInputDevices] = useState<MediaDeviceInfo[]>([])
  const [outputDevices, setOutputDevices] = useState<MediaDeviceInfo[]>([])
  const [isLoadingAudioDevices, setIsLoadingAudioDevices] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Requesting mediaDevices should be tied to user interaction (button press, etc)
  const refreshDevices = useCallback(async () => {
    setIsLoadingAudioDevices(true)
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      if (devices?.length > 0) {
        setInputDevices(devices.filter(device => device.kind === 'audioinput'))
        setOutputDevices(devices.filter(device => device.kind === 'audiooutput'))
        setError(null)
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Error Loading media devices')
    }
    setIsLoadingAudioDevices(false)
  }, [])

  return { inputDevices, outputDevices, refreshDevices, isLoadingAudioDevices, error }
}
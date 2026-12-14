import { useCallback, useState } from "react";

// TODO - this may differ on Windows and Android
export const DEFAULT_AUDIO_DEVICE_ID = 'default'

export type AudioDeviceLists = {
  inputDevices: MediaDeviceInfo[]
  outputDevices: MediaDeviceInfo[]
}

export function useAudioDevices() {
  const [inputDevices, setInputDevices] = useState<MediaDeviceInfo[]>([])
  const [outputDevices, setOutputDevices] = useState<MediaDeviceInfo[]>([])
  const [isLoadingAudioDevices, setIsLoadingAudioDevices] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Requesting mediaDevices should be tied to user interaction (button press, etc)
  const refreshDevices = useCallback(async (): Promise<AudioDeviceLists> => {
    setIsLoadingAudioDevices(true)
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const deviceLists = {
        inputDevices: devices?.filter(device => device.kind === 'audioinput') ?? [],
        outputDevices: devices?.filter(device => device.kind === 'audiooutput') ?? []
      }
      setInputDevices(deviceLists.inputDevices)
      setOutputDevices(deviceLists.outputDevices)
      setError(null)
      return deviceLists
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Error Loading media devices')
      throw error
    } finally {
      setIsLoadingAudioDevices(false)
    }
  }, [])

  return { inputDevices, outputDevices, refreshDevices, isLoadingAudioDevices, error }
}
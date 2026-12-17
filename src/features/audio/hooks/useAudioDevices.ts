import { useCallback, useEffect, useRef, useState } from "react";

// TODO - this may differ on Windows and Android
export const DEFAULT_AUDIO_DEVICE_ID = 'default'

export type AudioDeviceLists = {
  inputDevices: MediaDeviceInfo[]
  outputDevices: MediaDeviceInfo[]
}

export function useAudioDevices() {
  const isMountedRef = useRef(true)
  const [inputDevices, setInputDevices] = useState<MediaDeviceInfo[]>([])
  const [outputDevices, setOutputDevices] = useState<MediaDeviceInfo[]>([])
  const [isLoadingAudioDevices, setIsLoadingAudioDevices] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // keep track of component mount/unmount
  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
    }
  }, [])

  // Requesting mediaDevices should be tied to user interaction (button press, etc)
  const refreshDevices = useCallback(async (): Promise<AudioDeviceLists> => {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.enumerateDevices !== 'function'
    ) {
      if (isMountedRef.current) {
        setInputDevices([])
        setOutputDevices([])
        setError('Media devices are unsupported in this browser')
      }
      return {
        inputDevices: [],
        outputDevices: []
      }
    }

    if (isMountedRef.current) {
      setIsLoadingAudioDevices(true)
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();

      if (!isMountedRef.current) {
        return { inputDevices: [], outputDevices: [] }
      }

      const deviceLists = {
        inputDevices: devices?.filter(device => device.kind === 'audioinput') ?? [],
        outputDevices: devices?.filter(device => device.kind === 'audiooutput') ?? []
      }
      setInputDevices(deviceLists.inputDevices)
      setOutputDevices(deviceLists.outputDevices)
      setError(null)
      return deviceLists
    } catch (error) {
      if (isMountedRef.current) {
        setError(error instanceof Error ? error.message : 'Error Loading media devices')
      }
      throw error
    } finally {
      if (isMountedRef.current) {
        setIsLoadingAudioDevices(false)
      }
    }
  }, [])

  return { inputDevices, outputDevices, refreshDevices, isLoadingAudioDevices, error }
}
import { useCallback, useEffect, useState } from "react"

const MICROPHONE_PERMISSION: PermissionDescriptor = { name: 'microphone' }

export type MicrophonePermissionStatus = PermissionState | 'unknown' | 'unsupported' | 'checking'

export function useAudioPermissions() {
  const [microphonePermissionStatus, setMicrophonePermissionStatus] = useState<MicrophonePermissionStatus | null>('checking')
  const [error, setError] = useState<string | null>(null)
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus | null>(null)

  // Listen for permission status changes
  useEffect(() => {
    if (!permissionStatus) {
      return
    }

    const handlePermissionChange = () => {
      setMicrophonePermissionStatus(permissionStatus.state)
    }

    permissionStatus.addEventListener('change', handlePermissionChange)

    return () => {
      permissionStatus.removeEventListener('change', handlePermissionChange)
    }
  }, [permissionStatus])

  const queryMicrophonePermission = useCallback(async (): Promise<MicrophonePermissionStatus | null> => {
    let micPermissionStatus: MicrophonePermissionStatus = 'unsupported'
    if (typeof navigator === 'undefined' || typeof navigator.permissions?.query !== 'function') {
      setMicrophonePermissionStatus(micPermissionStatus)
      return micPermissionStatus
    }

    try {
      const permission: PermissionStatus = await navigator.permissions.query(MICROPHONE_PERMISSION)
      micPermissionStatus = permission.state
      setMicrophonePermissionStatus(micPermissionStatus)
      setPermissionStatus(permission)
    } catch (error) {
      if (error instanceof TypeError) {
        setMicrophonePermissionStatus(micPermissionStatus)
        return micPermissionStatus
      }

      // Catch all for other error types
      setError(error instanceof Error ? error.message : 'Error fetching microphone access')
    }
    return micPermissionStatus
  }, [])

  return { microphonePermissionStatus, queryMicrophonePermission, microphonePermissionError: error }
}
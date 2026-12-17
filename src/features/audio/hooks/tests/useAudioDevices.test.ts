import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockMediaDevices } from '@/test/mocks/mediaDevices'
import { useAudioDevices } from '../useAudioDevices'

describe('useAudioDevices', () => {
  beforeEach(() => {
    mockMediaDevices()
  })

  it('enumerates and filters input and output devices', async () => {
    const devices = [
      { kind: 'audioinput', deviceId: 'mic', label: 'Microphone' },
      { kind: 'audiooutput', deviceId: 'speaker', label: 'Speakers' },
      { kind: 'videoinput', deviceId: 'camera', label: 'Camera' },
    ] as MediaDeviceInfo[]
    const mediaDevices = mockMediaDevices({
      enumerateDevices: vi.fn().mockResolvedValue(devices),
    })
    const { result } = renderHook(() => useAudioDevices())

    let lists
    await act(async () => {
      lists = await result.current.refreshDevices()
    })

    expect(mediaDevices.enumerateDevices).toHaveBeenCalledOnce()
    expect(lists).toEqual({
      inputDevices: [devices[0]],
      outputDevices: [devices[1]],
    })
    await waitFor(() => expect(result.current.inputDevices).toEqual([devices[0]]))
    expect(result.current.outputDevices).toEqual([devices[1]])
  })

  it('returns empty lists for unsupported media devices', async () => {
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    })
    const { result } = renderHook(() => useAudioDevices())

    await act(async () => {
      await result.current.refreshDevices()
    })

    expect(result.current.inputDevices).toEqual([])
    expect(result.current.outputDevices).toEqual([])
    expect(result.current.error).toBe('Media devices are unsupported in this browser')
  })

  it('exposes enumeration failures', async () => {
    mockMediaDevices({
      enumerateDevices: vi.fn().mockRejectedValue(new Error('enumeration failed')),
    })
    const { result } = renderHook(() => useAudioDevices())

    await act(async () => {
      await result.current.refreshDevices().catch(error => {
        expect(error).toBeInstanceOf(Error)
        expect(error.message).toBe('enumeration failed')
      })
    })

    await waitFor(() => {
      expect(result.current.error).toBe('enumeration failed')
    })
  })
})

import { Button } from "@/components/ui/button"
import { useState } from "react"
import demoUrl from '../../../assets/demo.wav'

type DemoControlsProps = {
  onPlayDemoLoop: (demoUrl: string, finishPlayback: () => void) => Promise<void>,
  onStopDemoLoop: () => void
}

export function DemoControls({ onPlayDemoLoop, onStopDemoLoop }: DemoControlsProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  function finishPlayback() {
    setIsPlaying(false)
    setIsLoading(false)
  }

  async function play() {
    setIsLoading(true)
    try {
      await onPlayDemoLoop(demoUrl, finishPlayback)
      setIsPlaying(true)
    } catch (error) {
      console.error('Error with audio playback:', error)
    } finally {
      setIsLoading(false)
    }
  }
  function stop() {
    onStopDemoLoop()
    setIsPlaying(false)
  }

  return (
    <>
      <Button onClick={isPlaying ? stop : play} disabled={isLoading}>{isPlaying ? 'Stop' : 'Play'}</Button>
    </>
  )
}
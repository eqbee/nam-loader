import { Button } from "@/components/ui/button"
import { useState } from "react"
import demoUrl from '../../../assets/demo.wav'
import { useAudioConsole } from "../AudioConsoleContext"
import { toast } from "@/components/ui/toast"
import { PlayIcon, SquareIcon } from "lucide-react"

export function DemoControls() {
  const { isPending, getAudioEngine } = useAudioConsole()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  async function play() {
    setIsLoading(true)
    try {
      const engine = await getAudioEngine()
      await engine?.playDemo(demoUrl)
      setIsPlaying(true)
    } catch (err) {
      toast.add({
        type: "error",
        description: "Error starting demo playback.",
        priority: "high",
      })
      console.error('Error starting demo playback:', err instanceof Error ? err.message : 'no additional info')
      setIsPlaying(false)
    } finally {
      setIsLoading(false)
    }
  }

  async function stop() {
    try {
      setIsLoading(true)
      const engine = await getAudioEngine()
      engine?.stopDemoPlayback()
      setIsPlaying(false)
    } catch (err) {
      toast.add({
        type: "error",
        description: "Error stopping demo playback.",
        priority: "high",
      })
      console.error('Error stopping demo playback:', err instanceof Error ? err.message : 'no additional info')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <Button variant="outline" onClick={isPlaying ? stop : play} disabled={isLoading || isPending}>
        {isPlaying ? (<SquareIcon data-icon="inline-start"/>) : (<PlayIcon data-icon="inline-start"/>)}
        {isPlaying ? 'Stop' : 'Play'} Demo
      </Button>
    </>
  )
}
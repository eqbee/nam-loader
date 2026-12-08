import { InputPanel } from "./components/InputPanel";
import { useRef, useState } from "react";
import { AudioEngine } from "@/features/audio/engine/AudioEngine";
import { OutputPanel } from "./components/OutputPanel";
import { AmplifierPanel } from "./components/AmplifierPanel";
import { AudioConsoleContext } from "./AudioConsoleContext";

export function AudioConsole() {
  const audioEngineRef = useRef<AudioEngine | null>(null)
  const audioEngineInitializationRef = useRef<Promise<AudioEngine | null>>(null)
  const [isPending, setIsPending] = useState(false)
  const [canChangeOutputDevices, setCanChangeOutputDevices] = useState(false)

  async function getAudioEngine(): Promise<AudioEngine | null> {
    // return engine if it already exists
    if (audioEngineRef?.current) return audioEngineRef.current
    // return initialization promise if it's still loading
    if (audioEngineInitializationRef?.current) return audioEngineInitializationRef.current

    const initializeAudioEngine = AudioEngine.create()
      .then(engine => {
        audioEngineRef.current = engine
        setCanChangeOutputDevices(engine.canChangeOutputDevices)
        return engine
      })
      .finally(() => {
        audioEngineInitializationRef.current = null
        setIsPending(false)
      })

    audioEngineInitializationRef.current = initializeAudioEngine
    setIsPending(true)
    return initializeAudioEngine
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <AudioConsoleContext value={{
          isPending,
          canChangeOutputDevices,
          getAudioEngine
        }}>
          <InputPanel></InputPanel>
          <AmplifierPanel></AmplifierPanel>
          <OutputPanel></OutputPanel>
        </AudioConsoleContext>
      </div>
    </>
  )
}
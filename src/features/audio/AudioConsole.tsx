import { InputPanel } from "./components/InputPanel";
import { useRef, useState } from "react";
import { AudioEngine } from "@/features/audio/engine/AudioEngine";
import { AudioPlayback } from "@/features/audio/engine/AudioPlayback";
import { useAudioDevices } from "./hooks/useAudioDevices";
import { AudioStream } from "./engine/AudioStream";
import { OutputPanel } from "./components/OutputPanel";
import { AmplifierPanel } from "./components/AmplifierPanel";

export function AudioConsole() {
  const audioEngine = useRef<AudioEngine | null>(null)
  const audioPlayback = useRef<AudioPlayback | null>(null)
  const audioStream = useRef<AudioStream | null>(null)
  const { inputDevices, outputDevices, refreshDevices, isLoadingAudioDevices, error } = useAudioDevices()
  const [canSelectOutputDevice, setCanSelectOutputDevice] = useState<boolean>(false)

  async function getAudioEngine(): Promise<AudioEngine> {
    let currentEngine = audioEngine.current
    if (!currentEngine) {
      currentEngine = await AudioEngine.create();
      audioEngine.current = currentEngine
      setCanSelectOutputDevice(currentEngine.canChangeOutputDevices)
    }
    return currentEngine
  }
  async function getAudioPlayback(sourceUrl: string = '', finishPlayback: () => void = () => { }): Promise<AudioPlayback | null> {
    const currentAudioPlayback = audioPlayback?.current
    const currentAudioEngine = await getAudioEngine()
    if (!currentAudioPlayback || sourceUrl?.length > 0 ? currentAudioPlayback?.playbackSourceUrl !== sourceUrl : false) {
      const playback = new AudioPlayback(currentAudioEngine, sourceUrl, finishPlayback)
      audioPlayback.current = playback
    }
    return audioPlayback.current
  }
  async function getAudioStream(): Promise<AudioStream | null> {
    const currentAudioStream = audioStream?.current
    const currentAudioEngine = await getAudioEngine()
    if (!currentAudioStream) {
      const stream = new AudioStream(currentAudioEngine);
      audioStream.current = stream
    }
    return audioStream.current
  }

  async function playDemoLoop(url: string, finishPlayback: () => void) {
    // TODO - apply input/output volumes on start
    const playback = await getAudioPlayback(url, finishPlayback)
    if (playback) {
      try {
        await playback.play(true)
      } catch (error) {
        console.error('Error with audio playback:', error)
      }
    }
  }
  async function stopDemoLoop() {
    const playback = await getAudioPlayback()
    if (playback) {
      playback.stop()
    }
  }

  async function startAudioStream() {
    // TODO - apply input/output volumes on start
    // TODO - set initial deviceId if exists
    const stream = await getAudioStream()
    if (stream) {
      try {
        await stream.startAudioStream()
      } catch (error) {
        console.error('Error with audio stream:', error)
      }
    }
  }
  async function endAudioStream() {
    const stream = await getAudioStream()
    if (stream) {
      stream.endAudioStream()
    }
  }
  async function setAudioStreamInputDeviceId(deviceId: string | null) {
    if (audioStream?.current) {
      await audioStream.current.setDeviceId(deviceId)
    }
  }
  async function setAudioOutputDeviceId(deviceId: string | null) {
    if (audioEngine?.current) {
      await audioEngine.current.setOutputDeviceId(deviceId)
    }
  }
  function setInputVolumeDb(volume: number) {
    if (audioPlayback?.current) {
      audioPlayback.current.setInputVolumeDb(volume)
    }
    if (audioStream?.current) {
      audioStream.current.setInputVolumeDb(volume)
    }
  }
  function setOutputVolumeDb(volume: number) {
    if (audioPlayback?.current) {
      audioPlayback.current.setOutputVolumeDb(volume)
    }
    if (audioStream?.current) {
      audioStream.current.setOutputVolumeDb(volume)
    }
  }
  function muteOutputVolume() {
    if (audioPlayback?.current) {
      audioPlayback.current.muteOutputVolume()
    }
    if (audioStream?.current) {
      audioStream.current.muteOutputVolume()
    }
  }

  async function enableNamEngine(enabled: boolean, modelId?: number) {
    const engine = await getAudioEngine()
    if (engine) {
      await engine.enableNamNode(enabled, modelId)
    }
  }
  async function setNamModel(modelId: number) {
    const engine = await getAudioEngine()
    if (engine) {
      await engine.setNamModel(modelId)
    }
  }

  return (
    <>
      <div className="flex flex-col gap-3">
        <InputPanel
          inputDevices={inputDevices}
          isLoadingInputDevices={isLoadingAudioDevices}
          onRefreshInputDevices={refreshDevices}
          onPlayDemoLoop={(demoUrl, finishPlayback) => playDemoLoop(demoUrl, finishPlayback)}
          onStopDemoLoop={stopDemoLoop}
          onStartAudioStream={startAudioStream}
          onEndAudioStream={endAudioStream}
          onSetAudioStreamDeviceId={(deviceId) => setAudioStreamInputDeviceId(deviceId)}
          onInputVolumeChange={(volume) => setInputVolumeDb(volume)}
        ></InputPanel>
        <AmplifierPanel
          onNamEnable={(enabled, modelId) => enableNamEngine(enabled, modelId)}
          onSelectNamId={(namId) => setNamModel(namId)}
        ></AmplifierPanel>
        <OutputPanel
          canSelectOutputDevices={canSelectOutputDevice}
          outputDevices={outputDevices}
          isLoadingOutputDevices={isLoadingAudioDevices}
          onOutputVolumeChange={(volume) => setOutputVolumeDb(volume)}
          onMuteOutputVolume={muteOutputVolume}
          onSetAudioOutputDeviceId={(deviceId) => setAudioOutputDeviceId(deviceId)}
        ></OutputPanel>
        { error && (
          <div>Error: {error}</div>
        )}
      </div>
    </>
  )
}
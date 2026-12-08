import { createContext, use } from "react";
import type { AudioEngine } from "./engine/AudioEngine";

export interface AudioConsoleContextValue {
  isPending: boolean
  canChangeOutputDevices: boolean
  getAudioEngine: () => Promise<AudioEngine | null>
}

export const AudioConsoleContext = createContext<AudioConsoleContextValue | null>(null)

export function useAudioConsole(): AudioConsoleContextValue {
  const context = use(AudioConsoleContext)
  if (!context) {
    throw new Error('useAudioConsole must be used within an AudioConsole')
  }
  return context
}
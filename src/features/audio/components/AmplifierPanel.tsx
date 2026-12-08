import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { DEFAULT_NAM_PRESET_ID, NAM_PRESET_OPTIONS } from "../engine/AudioNamEngine";
import { useAudioConsole } from "../AudioConsoleContext";
import { toast } from "@/components/ui/toast";

export function AmplifierPanel() {
  const { isPending, getAudioEngine } = useAudioConsole()

  const [selectedModelId, setSelectedModelId] = useState<number>(DEFAULT_NAM_PRESET_ID)

  async function setModelId(value: number | null) {
    if (!value) {
      return
    }

    const currentValue = selectedModelId
    try {
      setSelectedModelId(value)
      const engine = await getAudioEngine()
      await engine?.setNamModel(value)
    } catch (err) {
      // user-facing error message
      toast.add({
        type: "error",
        description: "Error loading amp model",
        priority: "high",
      })
      console.error('Error loading nam file:', err instanceof Error ? err.message : 'no additional info')
      setSelectedModelId(currentValue)
    }
  }

  return (
    <div>
      <Select items={NAM_PRESET_OPTIONS} value={selectedModelId} onValueChange={(value) => setModelId(value)} disabled={isPending}>
        <SelectTrigger>
          <SelectValue placeholder="Amplifier model" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {NAM_PRESET_OPTIONS?.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
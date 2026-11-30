import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { DEFAULT_NAM_PRESET_ID, NAM_PRESET_OPTIONS } from "../engine/AudioNamEngine";

type AmplifierPanelProps = {
  onNamEnable: (enabled: boolean, modelId?: number) => void
  onSelectNamId: (modelId: number) => void
}

export function AmplifierPanel({ onNamEnable, onSelectNamId }: AmplifierPanelProps) {
  const [isNamEnabled, setIsNamEnabled] = useState(false)
  const [selectedNamId, setSelectedNamId] = useState<number>(DEFAULT_NAM_PRESET_ID)

  function toggleNamEnabled(enable: boolean) {
    if (!enable) {
      onNamEnable(false)
    } else if (selectedNamId) { // If a model is already selected, pass it
      onNamEnable(true, selectedNamId)
    } else {
      onNamEnable(true)
    }
    setIsNamEnabled(!isNamEnabled)    

  }
  function selectNamId(value: number | null) {
    if (!value) {
      return
    }
    setSelectedNamId(value)
    onSelectNamId(value)
  }

  return (
    <>
      <div className="flex flex-row space-x-2">
        <Switch id="power-switch" checked={isNamEnabled} onCheckedChange={(checked) => toggleNamEnabled(checked)}></Switch>
        <Label htmlFor="power-switch">Power</Label>
      </div>
      <div>
        <Select items={NAM_PRESET_OPTIONS} value={selectedNamId} onValueChange={(value) => selectNamId(value)} disabled={!isNamEnabled}>
          <SelectTrigger>
            <SelectValue placeholder="Output device" />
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
    </>
  )
}
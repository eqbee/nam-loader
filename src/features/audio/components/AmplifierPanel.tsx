import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { DEFAULT_NAM_PRESET_ID, NAM_PRESET_OPTIONS } from "../engine/AudioNamEngine";
import { useAudioConsole } from "../AudioConsoleContext";
import { toast } from "@/components/ui/toast";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { EQ_DEFAULT_VALUE, EQ_MAX_VALUE, EQ_MIN_VALUE, EQ_STEP_VALUE, type EqBand } from "../engine/AudioEqualization";
import { Separator } from "@/components/ui/separator";

export function AmplifierPanel() {
  const { isPending, getAudioEngine } = useAudioConsole()
  const [selectedModelId, setSelectedModelId] = useState<number>(DEFAULT_NAM_PRESET_ID)
  const [currentBassDb, setCurrentBassDb] = useState<number>(EQ_DEFAULT_VALUE)
  const [currentMidsDb, setCurrentMidsDb] = useState<number>(EQ_DEFAULT_VALUE)
  const [currentHighDb, setCurrentHighDb] = useState<number>(EQ_DEFAULT_VALUE)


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

  async function setEqBandGain(band: EqBand, gainDb: number) {
    if (band) {
      const currentEqBandValue = getCurrentEqBandValue(band) ?? EQ_DEFAULT_VALUE
      onEqBandValueChange(band, gainDb)
      try {
        const engine = await getAudioEngine()
        engine?.setEqGain(band, gainDb)
      } catch (err) {
        // user-facing error message
        toast.add({
          type: "error",
          description: "Error changing EQ value",
          priority: "high",
        })
        console.error('Error setting EQ value:', err instanceof Error ? err.message : 'no additional info')
        // revert to last known value
        onEqBandValueChange(band, currentEqBandValue)
      }
    }
  }

  function onEqBandValueChange(band: EqBand, gainDb: number) {
    switch (band) {
      case 'low':
        setCurrentBassDb(gainDb)
        return
      case 'mid':
        setCurrentMidsDb(gainDb)
        return
      case 'high':
        setCurrentHighDb(gainDb)
        return
      default:
        // do nothing
        return
    }
  }

  function getCurrentEqBandValue(band: EqBand): number | null {
    switch (band) {
      case 'low':
        return currentBassDb
      case 'mid':
        return currentMidsDb
      case 'high':
        return currentHighDb
      default:
        return null
    }
  }

  return (
    <div className="flex gap-3">
      <div className="flex flex-col flex-1 gap-2">
        <Label htmlFor="amp select">Amp Model</Label>
        <Select
          id="amp-select"
          items={NAM_PRESET_OPTIONS}
          value={selectedModelId}
          onValueChange={(value) => setModelId(value)}
          disabled={isPending}>
          <SelectTrigger className="w-full">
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
      <Separator orientation="vertical"/>
      <div className="flex flex-col flex-1 gap-2">
        <Label htmlFor="eq-panel">Equalization</Label>
        <div id="eq-panel" className="flex flex-row gap-4 justify-center w-full align-middle">
          <div className="grid gap-2">
            <Label htmlFor="bass-eq">Bass</Label>
            <Slider
              id="bass-eq"
              disabled={isPending}
              value={currentBassDb}
              onValueChange={(gainDb) => setEqBandGain('low', gainDb as number)}
              min={EQ_MIN_VALUE}
              max={EQ_MAX_VALUE}
              step={EQ_STEP_VALUE}
              orientation="vertical"
            ></Slider>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="mids-eq">Mids</Label>
            <Slider
              id="mids-eq"
              disabled={isPending}
              value={currentMidsDb}
              onValueChange={(gainDb) => setEqBandGain('mid', gainDb as number)}
              min={EQ_MIN_VALUE}
              max={EQ_MAX_VALUE}
              step={EQ_STEP_VALUE}
              orientation="vertical"
            ></Slider>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="high-eq">Treble</Label>
            <Slider
              id="high-eq"
              disabled={isPending}
              value={currentHighDb}
              onValueChange={(gainDb) => setEqBandGain('high', gainDb as number)}
              min={EQ_MIN_VALUE}
              max={EQ_MAX_VALUE}
              step={EQ_STEP_VALUE}
              orientation="vertical"
            ></Slider>
          </div>
        </div>
      </div>
    </div>
  )
}
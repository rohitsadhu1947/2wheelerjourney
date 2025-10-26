"use client"

import { useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calculator, Info, Percent } from "lucide-react"
import { cn } from "@/lib/utils"

interface IDVAdjustmentDialogProps {
  currentIDV: number
  idvChoice: "min" | "default" | "max"
  idvSlider: number
  onIDVChange: (choice: "min" | "default" | "max", sliderValue: number) => void
}

const IDV_PRESETS = [
  { value: "min", label: "Minimum", percentage: "95%", description: "Lower premium" },
  { value: "default", label: "Recommended", percentage: "100%", description: "Balanced coverage" },
  { value: "max", label: "Maximum", percentage: "105%", description: "Best protection" },
] as const

export function IDVAdjustmentDialog({ 
  currentIDV, 
  idvChoice, 
  idvSlider,
  onIDVChange 
}: IDVAdjustmentDialogProps) {
  const [open, setOpen] = useState(false)
  const [tempChoice, setTempChoice] = useState(idvChoice)
  const [tempSlider, setTempSlider] = useState(idvSlider)

  const handlePresetChange = (value: string) => {
    const choice = value as "min" | "default" | "max"
    setTempChoice(choice)
    if (value === "min") setTempSlider(95)
    else if (value === "max") setTempSlider(105)
    else setTempSlider(100)
  }

  const handleApply = () => {
    onIDVChange(tempChoice, tempSlider)
    setOpen(false)
  }

  const handleCancel = () => {
    setTempChoice(idvChoice)
    setTempSlider(idvSlider)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="w-full justify-between group hover:border-primary/50 transition-all h-9">
          <div className="flex items-center gap-1.5">
            <Calculator className="size-3.5 text-primary" />
            <span className="font-semibold text-xs">Adjust IDV</span>
          </div>
          <span className="text-[10px] text-muted-foreground group-hover:text-primary transition-colors">
            {idvSlider}%
          </span>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="sm:max-w-[420px] p-4 bg-gradient-to-br from-card to-card/95 border-2">
        <DialogHeader className="space-y-2 pb-2">
          <div className="flex items-center justify-center">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-accent shadow-md">
              <Calculator className="size-5 text-white" />
            </div>
          </div>
          <DialogTitle className="text-center text-lg">
            Adjust IDV
          </DialogTitle>
          <DialogDescription className="text-center text-xs">
            Set your vehicle's insured value
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Current IDV Display */}
          <div className="text-center p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <div className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ₹{Math.round(currentIDV * (tempSlider / 100)).toLocaleString()}
            </div>
            <div className="text-[10px] text-muted-foreground">{tempSlider}% of base value</div>
          </div>

          {/* IDV Presets */}
          <RadioGroup value={tempChoice} onValueChange={handlePresetChange} className="gap-1.5">
            {IDV_PRESETS.map((preset) => (
              <div
                key={preset.value}
                className={cn(
                  "flex items-center p-2 rounded-lg border cursor-pointer transition-all duration-200",
                  tempChoice === preset.value
                    ? "border-primary bg-gradient-to-br from-primary/10 to-accent/10"
                    : "border-border hover:border-primary/50 hover:bg-primary/5"
                )}
                onClick={() => handlePresetChange(preset.value)}
              >
                <RadioGroupItem value={preset.value} id={`idv-${preset.value}`} className="mt-0" />
                <Label
                  htmlFor={`idv-${preset.value}`}
                  className="flex-1 cursor-pointer flex items-center justify-between ml-2"
                >
                  <div>
                    <div className="font-semibold text-xs">{preset.label}</div>
                    <div className="text-[10px] text-muted-foreground">{preset.description}</div>
                  </div>
                  <div className="font-bold text-xs text-primary">{preset.percentage}</div>
                </Label>
              </div>
            ))}
          </RadioGroup>

          {/* Fine-tune Slider */}
          <div className="space-y-2 p-2 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold">Fine-tune</Label>
              <span className="text-xs font-bold text-primary">{tempSlider}%</span>
            </div>
            <Slider
              value={[tempSlider]}
              onValueChange={(v) => {
                setTempSlider(v[0])
                setTempChoice("custom" as any)
              }}
              min={95}
              max={105}
              step={1}
              className="flex-1"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground">
              <span>Min</span>
              <span>Max</span>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex gap-2 pt-1">
          <Button
            variant="outline"
            onClick={handleCancel}
            className="flex-1 h-8 text-xs"
          >
            Cancel
          </Button>
          <Button
            onClick={handleApply}
            className="flex-1 h-8 text-xs shadow-glow"
          >
            Apply
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


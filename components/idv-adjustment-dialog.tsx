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
import { Input } from "@/components/ui/input"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Calculator, Info, Percent } from "lucide-react"
import { cn } from "@/lib/utils"

interface IDVAdjustmentDialogProps {
  currentIDV: number
  minIDV: number
  maxIDV: number
  defaultIDV: number
  selectedIDV: number
  onIDVChange: (newIDV: number) => void
  compact?: boolean // For mobile compact button style
}

export function IDVAdjustmentDialog({ 
  currentIDV,
  minIDV,
  maxIDV,
  defaultIDV,
  selectedIDV,
  onIDVChange,
  compact = false
}: IDVAdjustmentDialogProps) {
  const [open, setOpen] = useState(false)
  const [tempIDV, setTempIDV] = useState(selectedIDV)
  const [inputValue, setInputValue] = useState(selectedIDV.toString())

  // Determine which preset is selected
  const getPresetChoice = (value: number): "min" | "default" | "max" | "custom" => {
    if (value === minIDV) return "min"
    if (value === maxIDV) return "max"
    if (value === defaultIDV) return "default"
    return "custom"
  }

  const [tempChoice, setTempChoice] = useState<"min" | "default" | "max" | "custom">(
    getPresetChoice(selectedIDV)
  )

  const IDV_PRESETS = [
    { 
      value: "min", 
      label: "Minimum", 
      amount: minIDV, 
      description: "Lower premium" 
    },
    { 
      value: "default", 
      label: "Recommended", 
      amount: defaultIDV, 
      description: "Balanced coverage" 
    },
    { 
      value: "max", 
      label: "Maximum", 
      amount: maxIDV, 
      description: "Best protection" 
    },
  ] as const

  const handlePresetChange = (value: string) => {
    const choice = value as "min" | "default" | "max"
    setTempChoice(choice)
    let newValue = defaultIDV
    if (value === "min") newValue = minIDV
    else if (value === "max") newValue = maxIDV
    else newValue = defaultIDV
    
    setTempIDV(newValue)
    setInputValue(newValue.toString())
  }

  const handleSliderChange = (value: number[]) => {
    const newValue = value[0]
    setTempIDV(newValue)
    setInputValue(newValue.toString())
    setTempChoice(getPresetChoice(newValue))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)
    
    // Parse and validate
    const numValue = parseFloat(value)
    if (!isNaN(numValue)) {
      // Clamp between min and max
      const clampedValue = Math.max(minIDV, Math.min(maxIDV, numValue))
      setTempIDV(clampedValue)
      setTempChoice(getPresetChoice(clampedValue))
    }
  }

  const handleInputBlur = () => {
    const numValue = parseFloat(inputValue)
    if (isNaN(numValue)) {
      // Reset to current slider value if invalid
      setInputValue(tempIDV.toString())
    } else {
      // Clamp and format
      const clampedValue = Math.max(minIDV, Math.min(maxIDV, numValue))
      setTempIDV(Math.round(clampedValue))
      setInputValue(Math.round(clampedValue).toString())
    }
  }

  const isValidValue = () => {
    const numValue = parseFloat(inputValue)
    return !isNaN(numValue) && numValue >= minIDV && numValue <= maxIDV
  }

  const handleApply = () => {
    if (isValidValue()) {
      onIDVChange(Math.round(tempIDV))
      setOpen(false)
    }
  }

  const handleCancel = () => {
    setTempIDV(selectedIDV)
    setInputValue(selectedIDV.toString())
    setTempChoice(getPresetChoice(selectedIDV))
    setOpen(false)
  }

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen)
    if (isOpen) {
      // Reset to current values when opening
      setTempIDV(selectedIDV)
      setInputValue(selectedIDV.toString())
      setTempChoice(getPresetChoice(selectedIDV))
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {compact ? (
          // Mobile compact card-style button
          <Button 
            variant="outline" 
            className="w-full h-auto flex-col items-start justify-start p-3 rounded-xl border-border bg-elevated shadow-sm hover:bg-accent/50 hover:border-primary/30 transition-all duration-200"
          >
            <div className="flex items-center justify-between w-full mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                  <Calculator className="size-3.5 text-primary" />
                </div>
                <span className="text-sm font-bold text-foreground">Vehicle Value</span>
              </div>
              <span className="text-xs font-bold text-primary">
                ₹{selectedIDV.toLocaleString()}
              </span>
            </div>
            <div className="text-[10px] text-muted-foreground text-left pl-10">
              Tap to adjust your IDV
            </div>
          </Button>
        ) : (
          // Desktop compact button
          <Button variant="outline" size="sm" className="w-full justify-between group hover:border-primary/50 transition-all h-9">
            <div className="flex items-center gap-1.5">
              <span className="font-semibold text-xs">Adjust IDV</span>
              <span className="text-[9px] text-muted-foreground">(Click to open)</span>
            </div>
            <span className="text-[10px] text-muted-foreground group-hover:text-primary transition-colors">
              ₹{selectedIDV.toLocaleString()}
            </span>
          </Button>
        )}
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
            Set your vehicle's insured declared value
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-2">
          {/* Current IDV Display */}
          <div className="text-center p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <div className="text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ₹{Math.round(tempIDV).toLocaleString()}
            </div>
            <div className="text-[10px] text-muted-foreground">Selected vehicle value</div>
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
                  <div className="font-bold text-xs text-primary">₹{preset.amount.toLocaleString()}</div>
                </Label>
              </div>
            ))}
          </RadioGroup>

          {/* Fine-tune Slider */}
          <div className="space-y-2 p-3 rounded-lg bg-muted/30 border border-border">
            <div className="flex items-center justify-between mb-2">
              <Label className="text-xs font-semibold">Fine-tune</Label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground">₹</span>
                <Input
                  type="number"
                  value={inputValue}
                  onChange={handleInputChange}
                  onBlur={handleInputBlur}
                  min={minIDV}
                  max={maxIDV}
                  step={100}
                  className={cn(
                    "w-24 h-7 text-xs text-right font-bold",
                    !isValidValue() && "border-destructive"
                  )}
                />
              </div>
            </div>
            <Slider
              value={[tempIDV]}
              onValueChange={handleSliderChange}
              min={minIDV}
              max={maxIDV}
              step={100}
              className="flex-1"
            />
            <div className="flex justify-between text-[9px] text-muted-foreground mt-1">
              <span>₹{minIDV.toLocaleString()}</span>
              <span>₹{maxIDV.toLocaleString()}</span>
            </div>
            {!isValidValue() && (
              <p className="text-[10px] text-destructive">
                Please enter a value between ₹{minIDV.toLocaleString()} and ₹{maxIDV.toLocaleString()}
              </p>
            )}
          </div>

          {/* Info Box */}
          <div className="flex items-start gap-2 p-2 rounded-lg bg-blue-500/10 border border-blue-500/20">
            <Info className="size-3.5 text-blue-500 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-muted-foreground leading-relaxed">
              IDV (Insured Declared Value) is the maximum amount your insurer will pay in case of total loss or theft. Higher IDV means better coverage but higher premium.
            </p>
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
            disabled={!isValidValue()}
            className="flex-1 h-8 text-xs shadow-glow disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Apply
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}


"use client"

import { useState } from "react"
import { useThemeConfig } from "./theme-config-provider"
import { Button } from "./ui/button"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "./ui/sheet"
import { Label } from "./ui/label"
import { Input } from "./ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select"
import { Slider } from "./ui/slider"
import { Switch } from "./ui/switch"
import { Separator } from "./ui/separator"
import { Palette, Type, CornerUpLeft, Moon, Sun, RotateCcw, CheckCircle2 } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs"
import { cn } from "@/lib/utils"

const presetColors = {
  blue: { primary: "#0ea5e9", accent: "#06b6d4" },
  purple: { primary: "#8b5cf6", accent: "#a78bfa" },
  green: { primary: "#10b981", accent: "#34d399" },
  orange: { primary: "#f97316", accent: "#fb923c" },
  pink: { primary: "#ec4899", accent: "#f472b6" },
  indigo: { primary: "#6366f1", accent: "#818cf8" },
}

const fontOptions = [
  { value: "var(--font-geist-sans)", label: "Geist Sans (Default)" },
  { value: "system-ui, sans-serif", label: "System UI" },
  { value: "Inter, sans-serif", label: "Inter" },
  { value: "'Segoe UI', Tahoma, sans-serif", label: "Segoe UI" },
  { value: "'Roboto', sans-serif", label: "Roboto" },
  { value: "'Open Sans', sans-serif", label: "Open Sans" },
]

const radiusOptions = [
  { value: "0rem", label: "None" },
  { value: "0.25rem", label: "Small" },
  { value: "0.5rem", label: "Medium" },
  { value: "1rem", label: "Large (Default)" },
  { value: "1.5rem", label: "Extra Large" },
]

export function ThemeCustomizer() {
  const { theme, updateTheme, resetTheme } = useThemeConfig()
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleColorChange = (key: keyof typeof theme, value: string) => {
    updateTheme({ [key]: value })
    showSavedIndicator()
  }

  const applyPreset = (preset: keyof typeof presetColors) => {
    updateTheme({
      primaryColor: presetColors[preset].primary,
      accentColor: presetColors[preset].accent,
    })
    showSavedIndicator()
  }

  const showSavedIndicator = () => {
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const handleReset = () => {
    resetTheme()
    showSavedIndicator()
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          className="fixed right-6 bottom-6 z-50 size-14 rounded-full shadow-2xl border-2 hover:scale-110 transition-all duration-200"
        >
          <Palette className="size-6" />
          <span className="sr-only">Customize Theme</span>
        </Button>
      </SheetTrigger>
      <SheetContent className="!w-full sm:!max-w-md !max-w-md overflow-y-auto p-6">
        <SheetHeader className="space-y-3">
          <SheetTitle className="text-2xl font-bold flex items-center gap-2">
            <Palette className="size-6 text-primary" />
            Theme Customizer
          </SheetTitle>
          <SheetDescription>
            Customize colors, fonts, and appearance. Changes are saved automatically.
          </SheetDescription>
        </SheetHeader>

        <div className="mt-8 space-y-6">
          <Tabs defaultValue="colors" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="colors">Colors</TabsTrigger>
              <TabsTrigger value="typography">Typography</TabsTrigger>
              <TabsTrigger value="layout">Layout</TabsTrigger>
            </TabsList>

            <TabsContent value="colors" className="space-y-6 mt-6">
              {/* Dark Mode Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95">
                <div className="flex items-center gap-3">
                  {theme.darkMode ? (
                    <Moon className="size-5 text-primary" />
                  ) : (
                    <Sun className="size-5 text-primary" />
                  )}
                  <div>
                    <Label htmlFor="dark-mode" className="text-base font-semibold">
                      Dark Mode
                    </Label>
                    <p className="text-xs text-muted-foreground">Toggle dark theme</p>
                  </div>
                </div>
                <Switch
                  id="dark-mode"
                  checked={theme.darkMode}
                  onCheckedChange={(checked) => {
                    updateTheme({ darkMode: checked })
                    showSavedIndicator()
                  }}
                />
              </div>

              <Separator />

              {/* Color Presets */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">Color Presets</Label>
                <div className="grid grid-cols-3 gap-3">
                  {Object.entries(presetColors).map(([name, colors]) => (
                    <button
                      key={name}
                      onClick={() => applyPreset(name as keyof typeof presetColors)}
                      className={cn(
                        "p-3 rounded-xl border-2 transition-all hover:scale-105",
                        theme.primaryColor === colors.primary
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border/50"
                      )}
                    >
                      <div className="flex gap-1 mb-2">
                        <div
                          className="size-8 rounded-lg"
                          style={{ backgroundColor: colors.primary }}
                        />
                        <div
                          className="size-8 rounded-lg"
                          style={{ backgroundColor: colors.accent }}
                        />
                      </div>
                      <p className="text-xs font-medium capitalize">{name}</p>
                    </button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Primary Color */}
              <div className="space-y-3">
                <Label htmlFor="primary-color" className="text-base font-semibold">
                  Primary Color
                </Label>
                <div className="flex gap-3">
                  <Input
                    id="primary-color"
                    type="color"
                    value={theme.primaryColor}
                    onChange={(e) => handleColorChange("primaryColor", e.target.value)}
                    className="h-12 w-20 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={theme.primaryColor}
                    onChange={(e) => handleColorChange("primaryColor", e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#0ea5e9"
                  />
                </div>
              </div>

              {/* Accent Color */}
              <div className="space-y-3">
                <Label htmlFor="accent-color" className="text-base font-semibold">
                  Accent Color
                </Label>
                <div className="flex gap-3">
                  <Input
                    id="accent-color"
                    type="color"
                    value={theme.accentColor}
                    onChange={(e) => handleColorChange("accentColor", e.target.value)}
                    className="h-12 w-20 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={theme.accentColor}
                    onChange={(e) => handleColorChange("accentColor", e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#06b6d4"
                  />
                </div>
              </div>

              {/* Success Color */}
              <div className="space-y-3">
                <Label htmlFor="success-color" className="text-base font-semibold">
                  Success Color
                </Label>
                <div className="flex gap-3">
                  <Input
                    id="success-color"
                    type="color"
                    value={theme.successColor}
                    onChange={(e) => handleColorChange("successColor", e.target.value)}
                    className="h-12 w-20 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={theme.successColor}
                    onChange={(e) => handleColorChange("successColor", e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#10b981"
                  />
                </div>
              </div>

              {/* Warning Color */}
              <div className="space-y-3">
                <Label htmlFor="warning-color" className="text-base font-semibold">
                  Warning Color
                </Label>
                <div className="flex gap-3">
                  <Input
                    id="warning-color"
                    type="color"
                    value={theme.warningColor}
                    onChange={(e) => handleColorChange("warningColor", e.target.value)}
                    className="h-12 w-20 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={theme.warningColor}
                    onChange={(e) => handleColorChange("warningColor", e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#f59e0b"
                  />
                </div>
              </div>

              {/* Destructive Color */}
              <div className="space-y-3">
                <Label htmlFor="destructive-color" className="text-base font-semibold">
                  Destructive Color
                </Label>
                <div className="flex gap-3">
                  <Input
                    id="destructive-color"
                    type="color"
                    value={theme.destructiveColor}
                    onChange={(e) => handleColorChange("destructiveColor", e.target.value)}
                    className="h-12 w-20 cursor-pointer"
                  />
                  <Input
                    type="text"
                    value={theme.destructiveColor}
                    onChange={(e) => handleColorChange("destructiveColor", e.target.value)}
                    className="flex-1 font-mono text-sm"
                    placeholder="#ef4444"
                  />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="typography" className="space-y-6 mt-6">
              {/* Font Family */}
              <div className="space-y-3">
                <Label htmlFor="font-family" className="text-base font-semibold flex items-center gap-2">
                  <Type className="size-4 text-primary" />
                  Body Font
                </Label>
                <Select
                  value={theme.fontFamily}
                  onValueChange={(value) => {
                    updateTheme({ fontFamily: value })
                    showSavedIndicator()
                  }}
                >
                  <SelectTrigger id="font-family">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {fontOptions.map((font) => (
                      <SelectItem key={font.value} value={font.value}>
                        {font.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Font Preview */}
              <div className="p-6 rounded-xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 space-y-3">
                <p className="text-xs text-muted-foreground">Preview</p>
                <h3 className="text-2xl font-bold" style={{ fontFamily: theme.fontFamily }}>
                  The quick brown fox
                </h3>
                <p className="text-base" style={{ fontFamily: theme.fontFamily }}>
                  Jumps over the lazy dog. 0123456789
                </p>
              </div>
            </TabsContent>

            <TabsContent value="layout" className="space-y-6 mt-6">
              {/* Plan Card Layout Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95">
                <div className="flex items-center gap-3">
                  <Palette className="size-5 text-primary" />
                  <div>
                    <Label htmlFor="plan-layout" className="text-base font-semibold">
                      Horizontal Plan Cards
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {theme.planCardLayout === "horizontal" ? "Full-width layout" : "Grid layout"}
                    </p>
                  </div>
                </div>
                <Switch
                  id="plan-layout"
                  checked={theme.planCardLayout === "horizontal"}
                  onCheckedChange={(checked) => {
                    updateTheme({ planCardLayout: checked ? "horizontal" : "vertical" })
                    showSavedIndicator()
                  }}
                />
              </div>

              <Separator />

              {/* Coverage Mode Toggle */}
              <div className="flex items-center justify-between p-4 rounded-xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 text-primary" />
                  <div>
                    <Label htmlFor="coverage-mode" className="text-base font-semibold">
                      Dynamic Add-on Pricing
                    </Label>
                    <p className="text-xs text-muted-foreground">
                      {theme.coverageMode === "dynamic-pricing" 
                        ? "Client-side calculation (faster)" 
                        : "API fetch on each toggle (current)"}
                    </p>
                  </div>
                </div>
                <Switch
                  id="coverage-mode"
                  checked={theme.coverageMode === "dynamic-pricing"}
                  onCheckedChange={(checked) => {
                    updateTheme({ coverageMode: checked ? "dynamic-pricing" : "manual-fetch" })
                    showSavedIndicator()
                  }}
                />
              </div>

              <Separator />

              {/* Border Radius */}
              <div className="space-y-3">
                <Label htmlFor="border-radius" className="text-base font-semibold flex items-center gap-2">
                  <CornerUpLeft className="size-4 text-primary" />
                  Border Radius
                </Label>
                <Select
                  value={theme.borderRadius}
                  onValueChange={(value) => {
                    updateTheme({ borderRadius: value })
                    showSavedIndicator()
                  }}
                >
                  <SelectTrigger id="border-radius">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {radiusOptions.map((option) => (
                      <SelectItem key={option.value} value={option.value}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Radius Preview */}
              <div className="grid grid-cols-2 gap-4">
                {radiusOptions.map((option) => (
                  <div
                    key={option.value}
                    className={cn(
                      "p-4 border-2 bg-primary/10 transition-all",
                      theme.borderRadius === option.value
                        ? "border-primary ring-2 ring-primary/20"
                        : "border-border/50"
                    )}
                    style={{ borderRadius: option.value }}
                  >
                    <p className="text-xs font-medium text-center">{option.label}</p>
                  </div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          <Separator />

          {/* Reset Button */}
          <Button
            variant="outline"
            onClick={handleReset}
            className="w-full justify-center gap-2 border-2 hover:border-destructive hover:text-destructive"
          >
            <RotateCcw className="size-4" />
            Reset to Default Theme
          </Button>
        </div>
        
        {/* Theme Saved Message - Fixed at Bottom */}
        {saved && (
          <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 text-sm text-green-600 font-semibold bg-green-50 dark:bg-green-900/20 px-4 py-2.5 rounded-lg shadow-lg border border-green-200 dark:border-green-800 animate-fade-in">
            <CheckCircle2 className="size-4" />
            Theme saved!
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}


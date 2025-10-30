"use client"

import { Switch } from "@/components/ui/switch"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Shield, Info, Plus } from "lucide-react"
import { COVERAGE_INFO, USER_SELECTABLE_COVERAGES, type UserCoverageCode } from "@/lib/utils/coverage"

interface CoverageSelectorProps {
  selectedCoverages: string[]
  onToggle: (coverageCode: string) => void
  onClearAll: () => void
}

export function CoverageSelector({ selectedCoverages, onToggle, onClearAll }: CoverageSelectorProps) {
  const categories = {
    protection: { label: "Protection" },
    liability: { label: "Liability" },
    accessories: { label: "Accessories" },
    personal: { label: "Personal" },
  }

  // Group coverages by category
  const groupedCoverages = USER_SELECTABLE_COVERAGES.reduce((acc, code) => {
    const info = COVERAGE_INFO[code]
    if (info) {
      if (!acc[info.category]) {
        acc[info.category] = []
      }
      acc[info.category].push({ code, info })
    }
    return acc
  }, {} as Record<string, Array<{ code: string; info: typeof COVERAGE_INFO[string] }>>)

  const CoveragesList = () => (
    <div className="space-y-4">
      {Object.entries(groupedCoverages).map(([category, coverages]) => {
        const categoryInfo = categories[category as keyof typeof categories]
        
        return (
          <div key={category} className="space-y-2">
            {/* Category Header - Monochromatic */}
            <div className="flex items-center gap-2 mb-2">
              <div className="text-[10px] font-semibold px-2 py-0.5 rounded-md border bg-muted/50 text-muted-foreground border-border">
                {categoryInfo.label}
              </div>
              <div className="flex-1 h-px bg-border" />
            </div>

            {/* Coverages in Category - Monochromatic */}
            <div className="space-y-2">
              {coverages.map(({ code, info }) => {
                const isSelected = selectedCoverages.includes(code)
                
                return (
                  <label
                    key={code}
                    className={`flex items-start gap-2.5 p-2.5 rounded-lg border cursor-pointer transition-all hover:border-primary/30 ${
                      isSelected
                        ? 'bg-primary/5 border-primary/30'
                        : 'bg-muted/30 border-border/50'
                    }`}
                  >
                    {/* Desktop: Checkbox on right, Mobile: Checkbox on left */}
                    <div className="md:hidden">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggle(code)}
                        className="mt-0.5"
                      />
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-sm text-foreground mb-0.5">
                        {info.name}
                      </div>
                      <div className="text-[11px] text-muted-foreground leading-tight">
                        {info.description}
                      </div>
                    </div>
                    
                    {/* Desktop: Checkbox on right side */}
                    <div className="hidden md:block">
                      <Checkbox
                        checked={isSelected}
                        onCheckedChange={() => onToggle(code)}
                        className="mt-0.5"
                      />
                    </div>
                  </label>
                )
              })}
            </div>
          </div>
        )
      })}
    </div>
  )

  return (
    <>
      {/* Mobile: Sheet/Popup */}
      <div className="md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button 
              variant="outline" 
              className="w-full h-auto flex-col items-start justify-start p-3 rounded-xl border-border bg-elevated shadow-sm hover:bg-accent/50 hover:border-primary/30 transition-all duration-200"
            >
              <div className="flex items-center justify-between w-full mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                    <Shield className="size-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-bold text-foreground">Select Add-ons</span>
                </div>
                <Badge variant="secondary" className="font-semibold">
                  {selectedCoverages.length}
                </Badge>
              </div>
              <div className="text-[10px] text-muted-foreground text-left pl-10">
                Tap to customize your coverage
              </div>
            </Button>
          </SheetTrigger>
          
          <SheetContent side="bottom" className="h-[85vh] grid grid-rows-[auto_1fr_auto] p-4">
            <SheetHeader className="pb-4">
              <div className="flex items-center gap-2 mb-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                  <Shield className="size-5 text-primary" />
                </div>
                <div className="flex-1">
                  <SheetTitle className="text-lg font-bold text-foreground">Select Add-ons</SheetTitle>
                  <p className="text-[11px] text-muted-foreground leading-tight mt-0.5">Customize your coverage</p>
                </div>
              </div>
              <div className="text-xs text-muted-foreground flex items-start gap-1.5 p-2.5 rounded-lg bg-muted/30 mt-2">
                <Info className="size-3 mt-0.5 flex-shrink-0 text-primary" />
                <span>Select add-ons to apply to all plans. Pricing varies by insurer.</span>
              </div>
            </SheetHeader>

            {/* Coverages List */}
            <div className="overflow-y-auto pr-1">
              <CoveragesList />
            </div>

            {/* Footer Actions */}
            <div className="border-t border-border/50 pt-3 space-y-3">
              {/* Summary */}
              <div className="p-2.5 rounded-lg bg-muted/30 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Selected add-ons:</span>
                  <span className="font-semibold">{selectedCoverages.length} of {USER_SELECTABLE_COVERAGES.length}</span>
                </div>
              </div>
              
              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={onClearAll}
                  disabled={selectedCoverages.length === 0}
                  className="flex-1"
                >
                  Clear All
                </Button>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop: Sidebar */}
      <div className="hidden md:block sticky top-16 space-y-3 h-fit">
        <div className="rounded-xl border border-border bg-elevated shadow-sm p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
              <Shield className="size-4 text-primary" />
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-base font-bold text-foreground">Select Add-ons</div>
                  <p className="text-[10px] text-muted-foreground leading-tight">Customize your coverage</p>
                </div>
                <Badge variant="secondary" className="font-semibold ml-2">
                  {selectedCoverages.length}
                </Badge>
              </div>
            </div>
          </div>

          <div className="text-xs text-muted-foreground mb-3 flex items-start gap-1.5 p-2 rounded-lg bg-muted/30">
            <Info className="size-3 mt-0.5 flex-shrink-0 text-primary" />
            <span>Select add-ons to apply to all plans. Pricing varies by insurer.</span>
          </div>

          {/* Coverages List */}
          <div className="max-h-[60vh] overflow-y-auto pr-1">
            <CoveragesList />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-3 pt-3 border-t border-border/50">
            <Button
              variant="outline"
              size="sm"
              onClick={onClearAll}
              disabled={selectedCoverages.length === 0}
              className="flex-1"
            >
              Clear All
            </Button>
          </div>

          {/* Summary */}
          <div className="mt-3 p-2.5 rounded-lg bg-muted/30 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Selected add-ons:</span>
              <span className="font-semibold">{selectedCoverages.length} of {USER_SELECTABLE_COVERAGES.length}</span>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}


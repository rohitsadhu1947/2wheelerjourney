"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { Shield, CheckCircle2, XCircle, Award, TrendingUp, Zap, X as CloseIcon, Info, Plus } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { getCoverageInfo } from "@/lib/utils/coverage"
import type { Plan } from "./plan-card"

// Insurer logo mapping - Using CloudFront CDN URLs
const INSURER_LOGOS: Record<string, string> = {
  "ICICI Lombard": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/15_ICIC_LOMBARD.png",
  "Digit Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/12_godigit.jpg",
  "HDFC ERGO": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/14_HDFC_ERGO.png",
  "Bajaj Allianz": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/16_Bajaj_Allianz.png",
  "Kotak General Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/30_kotakLife.png",
  "Tata AIG": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/22_TATA_AIG.png",
}

export function CompareBar({
  plans,
  selectedIds,
  onClear,
  onRemove,
}: {
  plans: Plan[]
  selectedIds: string[]
  onClear: () => void
  onRemove: (id: string) => void
}) {
  const [open, setOpen] = useState(false)
  const selected = plans.filter((p) => selectedIds.includes(p.id))
  const canAddMore = selectedIds.length < 3

  const handleAddMore = () => {
    setOpen(false)
    // Scroll to plans section after a small delay to allow dialog to close
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }, 100)
  }

  if (selectedIds.length < 2) return null

  return (
    <div className="fixed inset-x-0 bottom-0 border-t-2 border-primary/20 backdrop-blur-md bg-background/95 shadow-2xl animate-slide-up z-40">
      <div className="mx-auto max-w-screen-xl px-4 py-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex-1 overflow-x-auto">
            <div className="flex items-stretch gap-3 pb-1">
              {selected.map((p) => {
                const logoUrl = INSURER_LOGOS[p.insurer] || "/insurer-logo.jpg"
                return (
                  <div key={p.id} className="flex-shrink-0 w-[200px] rounded-xl border-2 border-primary/20 bg-card p-3 shadow-md hover:shadow-lg transition-shadow">
                    <div className="flex items-start gap-3 mb-2">
                      {/* Insurer Logo */}
                      <div className="flex-shrink-0 size-12 rounded-lg bg-white border shadow-sm p-1.5 flex items-center justify-center">
                        <img 
                          src={logoUrl} 
                          alt={p.insurer} 
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            e.currentTarget.src = "/insurer-logo.jpg"
                          }}
                        />
                      </div>
                      
                      {/* Plan Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-1">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold truncate">{p.insurer}</div>
                            <div className="text-xs text-muted-foreground font-semibold mt-0.5">₹{p.price.toLocaleString()}</div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => onRemove(p.id)} 
                            className="h-6 w-6 p-0 hover:bg-destructive/10 hover:text-destructive flex-shrink-0"
                            aria-label={`Remove ${p.insurer}`}
                          >
                            ✕
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
              
              {/* Add More Button - Only show when < 3 plans */}
              {canAddMore && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                <button
                  onClick={handleAddMore}
                  className="flex-shrink-0 w-[200px] rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 p-3 transition-all group"
                >
                        <div className="flex items-center justify-center h-full gap-2">
                    <div className="size-12 rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                            <Plus className="size-6 text-primary" strokeWidth={2.5} />
                    </div>
                          <Info className="size-4 text-muted-foreground" />
                  </div>
                </button>
                    </TooltipTrigger>
                    <TooltipContent side="top" className="font-medium">
                      <p>Add another plan to compare (up to 3)</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="shadow-glow font-bold whitespace-nowrap">
                  Compare {selectedIds.length} Plans →
                </Button>
              </DialogTrigger>
              
              <DialogContent className="max-w-[98vw] sm:max-w-[95vw] lg:max-w-[1400px] w-full max-h-[95vh] p-0 gap-0 print:max-w-full print:max-h-full">
                {/* Header */}
                <DialogHeader className="px-4 py-3 border-b bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 sticky top-0 z-20 backdrop-blur-sm print:static print:py-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center print:hidden">
                        <Shield className="size-4 text-primary-foreground" />
                      </div>
                      <div>
                        <DialogTitle className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent print:text-base print:text-foreground">
                          Compare Insurance Plans
                        </DialogTitle>
                        <p className="text-xs text-muted-foreground print:hidden">
                          {selected.length} plan{selected.length !== 1 ? 's' : ''} comparison
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 print:hidden">
                      <Badge variant="secondary" className="font-bold text-sm px-3 py-1">
                        {selected.length} / 3
                      </Badge>
                      {canAddMore && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleAddMore}
                          className="font-semibold text-xs"
                        >
                          <Plus className="size-3 mr-1" />
                          Add
                        </Button>
                      )}
                    </div>
                  </div>
                </DialogHeader>

                {/* Content - Single Scrollable View */}
                <div className="overflow-auto max-h-[calc(95vh-80px)] p-4 print:overflow-visible print:max-h-full print:p-2">
                  <div className="space-y-4 print:space-y-2">
                    {/* Plan Overview Cards */}
                    <section className="print:break-inside-avoid">
                      <h3 className="text-base font-bold mb-2 flex items-center gap-1.5 print:text-sm print:mb-1">
                        <Shield className="size-4 text-primary print:size-3" />
                        Plan Overview
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
                        {selected.map((plan) => {
                          const logoUrl = INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"
                          const selectedCoverages = plan.premiumBreakup?.coverages?.filter(
                            c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                          ) || []
                          
                          return (
                            <div key={plan.id} className="relative rounded-lg border border-primary/20 bg-gradient-to-br from-card to-muted/20 p-3 print:p-2 print:break-inside-avoid">
                              {/* Remove button */}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onRemove(plan.id)}
                                className="absolute top-1 right-1 size-6 rounded-full hover:bg-destructive/10 hover:text-destructive print:hidden"
                              >
                                <CloseIcon className="size-3" />
                              </Button>

                              {/* Logo & Insurer */}
                              <div className="flex flex-col items-center gap-1.5 mb-2 print:mb-1">
                                <div className="size-10 rounded-lg bg-white border shadow-sm p-1.5 flex items-center justify-center print:size-8 print:p-1">
                                  <img 
                                    src={logoUrl} 
                                    alt={plan.insurer} 
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      e.currentTarget.src = "/insurer-logo.jpg"
                                    }}
                                  />
                                </div>
                                <div className="text-center">
                                  <h4 className="font-bold text-sm print:text-xs">{plan.insurer}</h4>
                                  <div className="flex items-center justify-center gap-1 text-[10px] text-muted-foreground print:text-[8px]">
                                    <Award className="size-2.5" />
                                    <span>{plan.settlementRatio}% Claims</span>
                                  </div>
                                </div>
                              </div>

                              {/* Premium */}
                              <div className="text-center mb-2 p-2 rounded-md bg-primary/5 border border-primary/20 print:mb-1 print:p-1">
                                <div className="text-[9px] text-muted-foreground print:text-[7px]">Total Premium</div>
                                <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent print:text-sm print:text-foreground">
                                  ₹{plan.price.toLocaleString()}
                                </div>
                                <div className="text-[8px] text-muted-foreground print:text-[7px]">per year</div>
                              </div>

                              {/* Quick Stats */}
                              <div className="space-y-1 print:space-y-0.5">
                                <div className="flex items-center justify-between p-1.5 rounded-md bg-background/60 border text-xs print:p-1 print:text-[9px]">
                                  <span className="text-muted-foreground">IDV</span>
                                  <span className="font-bold">₹{(plan.idv / 100000).toFixed(2)}L</span>
                                </div>
                                <div className="flex items-center justify-between p-1.5 rounded-md bg-background/60 border text-xs print:p-1 print:text-[9px]">
                                  <span className="text-muted-foreground">Garages</span>
                                  <span className="font-bold">{(plan.garages / 1000).toFixed(1)}K</span>
                                </div>
                                <div className="flex items-center justify-between p-1.5 rounded-md bg-background/60 border text-xs print:p-1 print:text-[9px]">
                                  <span className="text-muted-foreground">Add-ons</span>
                                  <Badge variant="secondary" className="font-bold text-[10px] px-1.5 py-0 print:text-[8px]">
                                    {selectedCoverages.length}
                                  </Badge>
                                </div>
                              </div>

                              {/* NCB Badge */}
                              {plan.premiumBreakup?.ncbPercentage && plan.premiumBreakup.ncbPercentage > 0 && (
                                <div className="mt-2 flex justify-center print:mt-1">
                                  <Badge className="bg-green-500/10 text-green-700 border-green-500/20 font-bold text-[9px] px-1.5 py-0 print:text-[8px]">
                                    <Zap className="size-2.5 mr-0.5" />
                                    {plan.premiumBreakup.ncbPercentage}% NCB
                                  </Badge>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </section>

                    <Separator className="print:my-1" />

                    {/* Premium Breakdown Table */}
                    <section className="print:break-inside-avoid">
                      <h3 className="text-base font-bold mb-2 flex items-center gap-1.5 print:text-sm print:mb-1">
                        <TrendingUp className="size-4 text-primary print:size-3" />
                              Premium Breakdown
                            </h3>
                      <div className="rounded-lg border bg-card overflow-hidden print:rounded-md">
                          <div className="overflow-x-auto">
                          <table className="w-full text-xs print:text-[9px]">
                              <thead>
                                <tr className="border-b bg-muted/30">
                                <th className="text-left p-2 font-semibold print:p-1">Component</th>
                                  {selected.map((plan) => (
                                  <th key={plan.id} className="text-center p-2 font-semibold min-w-[120px] print:p-1 print:min-w-[80px]">
                                      {plan.insurer}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                <td className="p-2 text-muted-foreground font-medium print:p-1">IDV</td>
                                  {selected.map((plan) => (
                                  <td key={plan.id} className="p-2 text-center font-semibold print:p-1">
                                      ₹{plan.idv.toLocaleString()}
                                    </td>
                                  ))}
                                </tr>
                                {selected.some(p => p.calculatedPremium) && (
                                  <>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                    <td className="p-2 text-muted-foreground font-medium print:p-1">Base Premium</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center font-semibold print:p-1">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.basePremium.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                    <td className="p-2 text-muted-foreground font-medium print:p-1">Add-ons</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center font-semibold text-primary print:p-1">
                                          {plan.calculatedPremium && plan.calculatedPremium.coveragesTotal > 0 
                                            ? `+₹${plan.calculatedPremium.coveragesTotal.toLocaleString()}` 
                                            : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                    <td className="p-2 text-muted-foreground font-medium print:p-1">NCB Discount</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center font-semibold text-green-600 print:p-1">
                                          {plan.premiumBreakup?.noClaimBonus && plan.premiumBreakup.noClaimBonus < 0 
                                            ? `−₹${Math.abs(plan.premiumBreakup.noClaimBonus).toLocaleString()}` 
                                            : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                    <td className="p-2 text-muted-foreground font-medium print:p-1">Subtotal</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center font-semibold print:p-1">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.subtotal.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                    <td className="p-2 text-muted-foreground font-medium print:p-1">GST (18%)</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center font-semibold print:p-1">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.gst.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="bg-primary/5 font-bold">
                                    <td className="p-2 print:p-1">Total</td>
                                      {selected.map((plan) => (
                                      <td key={plan.id} className="p-2 text-center print:p-1">
                                        <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent print:text-foreground">
                                            ₹{plan.calculatedPremium?.total.toLocaleString() || plan.price.toLocaleString()}
                                          </span>
                                        </td>
                                      ))}
                                    </tr>
                                  </>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                    </section>

                    <Separator className="print:my-1" />

                    {/* Coverage & Protection Section */}
                    <section className="print:break-inside-avoid">
                      <h3 className="text-base font-bold mb-2 flex items-center gap-1.5 print:text-sm print:mb-1">
                        <Shield className="size-4 text-primary print:size-3" />
                        Coverage & Protection
                      </h3>
                      <div className="space-y-3 print:space-y-1">
                        {/* Coverage Stats */}
                        <div className="rounded-lg border bg-card overflow-hidden print:rounded-md">
                          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-3 py-2 border-b print:px-2 print:py-1">
                            <h4 className="font-bold text-sm flex items-center gap-1.5 print:text-xs">
                              <Shield className="size-3 text-blue-600 print:size-2.5" />
                              Coverage Stats
                            </h4>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-xs print:text-[9px]">
                              <thead>
                                <tr className="border-b bg-muted/30">
                                  <th className="text-left p-2 font-semibold print:p-1">Feature</th>
                                  {selected.map((plan) => (
                                    <th key={plan.id} className="text-center p-2 font-semibold min-w-[120px] print:p-1 print:min-w-[80px]">
                                      {plan.insurer}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-2 text-muted-foreground font-medium print:p-1">Cashless Garages</td>
                                  {selected.map((plan) => (
                                    <td key={plan.id} className="p-2 text-center font-bold print:p-1">
                                      {plan.garages.toLocaleString()}
                                    </td>
                                  ))}
                                </tr>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-2 text-muted-foreground font-medium print:p-1">Settlement Ratio</td>
                                  {selected.map((plan) => (
                                    <td key={plan.id} className="p-2 text-center print:p-1">
                                      <Badge 
                                        variant={plan.settlementRatio >= 97 ? "default" : "secondary"}
                                        className={`font-bold text-xs px-1.5 py-0 print:text-[8px] ${plan.settlementRatio >= 97 ? "bg-green-600" : ""}`}
                                      >
                                        {plan.settlementRatio}%
                                      </Badge>
                                    </td>
                                  ))}
                                </tr>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-2 text-muted-foreground font-medium print:p-1">Add-ons Selected</td>
                                  {selected.map((plan) => {
                                    const count = plan.premiumBreakup?.coverages?.filter(
                                      c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                                    ).length || 0
                                    return (
                                      <td key={plan.id} className="p-2 text-center print:p-1">
                                        <Badge variant="secondary" className="font-bold text-xs px-1.5 py-0 print:text-[8px]">
                                          {count}
                                        </Badge>
                                      </td>
                                    )
                                  })}
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Selected Add-ons */}
                        <div className="rounded-lg border bg-card overflow-hidden print:rounded-md print:break-inside-avoid">
                          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-3 py-2 border-b print:px-2 print:py-1">
                            <h4 className="font-bold text-sm flex items-center gap-1.5 print:text-xs">
                              <Zap className="size-3 text-purple-600 print:size-2.5" />
                              Selected Add-ons
                            </h4>
                          </div>
                          <div className="p-3 print:p-2">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 print:grid-cols-3 print:gap-2">
                              {selected.map((plan) => {
                                const selectedCoverages = plan.premiumBreakup?.coverages?.filter(
                                  c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                                ) || []
                                
                                return (
                                  <div key={plan.id} className="rounded-lg border border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5 p-3 print:p-2 print:break-inside-avoid">
                                    <div className="flex items-center gap-2 mb-2 pb-2 border-b print:mb-1 print:pb-1">
                                      <div className="size-8 rounded-md bg-white border shadow-sm p-1 flex items-center justify-center print:size-6">
                                        <img 
                                          src={INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"} 
                                          alt={plan.insurer} 
                                          className="w-full h-full object-contain"
                                          onError={(e) => {
                                            e.currentTarget.src = "/insurer-logo.jpg"
                                          }}
                                        />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <h4 className="font-bold text-xs truncate print:text-[10px]">{plan.insurer}</h4>
                                        <p className="text-[10px] text-muted-foreground print:text-[8px]">
                                          {selectedCoverages.length} add-on{selectedCoverages.length !== 1 ? 's' : ''}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {selectedCoverages.length > 0 ? (
                                      <div className="space-y-1.5 print:space-y-1">
                                        {selectedCoverages.map((coverage) => {
                                          const coverageInfo = getCoverageInfo(coverage.coverageCode)
                                          return (
                                            <div 
                                              key={coverage.coverageCode}
                                              className="flex items-start gap-1.5 p-2 rounded-md bg-white/50 border border-purple-500/20 print:p-1"
                                            >
                                              <CheckCircle2 className="size-3 text-purple-600 mt-0.5 flex-shrink-0 print:size-2.5" />
                                              <div className="flex-1 min-w-0">
                                                <div className="font-medium text-[11px] leading-tight print:text-[9px]">
                                                  {coverageInfo?.name || coverage.coverageCode}
                                                </div>
                                                <div className="text-[10px] font-bold text-purple-600 mt-0.5 print:text-[8px]">
                                                  +₹{coverage.coverageAmount}
                                                </div>
                                              </div>
                                            </div>
                                          )
                                        })}
                                      </div>
                                    ) : (
                                      <div className="text-center py-4 text-muted-foreground text-xs print:py-2 print:text-[9px]">
                                        <Info className="size-6 mx-auto mb-1 opacity-50 print:size-4" />
                                        No add-ons
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </section>
                      </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button variant="outline" onClick={onClear} className="font-semibold whitespace-nowrap">
              Clear All
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

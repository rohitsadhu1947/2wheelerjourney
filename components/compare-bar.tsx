"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Shield, CheckCircle2, XCircle, Award, TrendingUp, Zap, X as CloseIcon, Info } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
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
                <button
                  onClick={handleAddMore}
                  className="flex-shrink-0 w-[200px] rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 hover:border-primary/50 p-3 transition-all group"
                >
                  <div className="flex flex-col items-center justify-center h-full gap-2 text-center">
                    <div className="size-12 rounded-lg bg-primary/10 border border-primary/20 group-hover:bg-primary/20 flex items-center justify-center transition-colors">
                      <svg className="size-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-sm font-bold text-primary">Add Plan</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Compare up to 3</div>
                    </div>
                  </div>
                </button>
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
              
              <DialogContent className="max-w-[98vw] sm:max-w-[95vw] lg:max-w-[1400px] w-full max-h-[95vh] p-0 gap-0">
                {/* Header */}
                <DialogHeader className="px-6 py-5 border-b bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="size-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                        <Shield className="size-5 text-primary-foreground" />
                      </div>
                      <div>
                        <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                          Compare Insurance Plans
                        </DialogTitle>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          Side-by-side comparison of {selected.length} selected plan{selected.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="font-bold text-base px-4 py-1.5">
                        {selected.length} / 3 Plans
                      </Badge>
                      {canAddMore && (
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={handleAddMore}
                          className="font-semibold"
                        >
                          <svg className="size-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Add Plan
                        </Button>
                      )}
                    </div>
                  </div>
                </DialogHeader>

                {/* Content */}
                <div className="overflow-auto max-h-[calc(95vh-100px)]">
                  <Tabs defaultValue="overview" className="w-full">
                    <div className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm border-b px-6 py-3">
                      <TabsList className="grid w-full max-w-2xl grid-cols-4 h-11">
                        <TabsTrigger value="overview" className="text-xs sm:text-sm font-semibold">Overview</TabsTrigger>
                        <TabsTrigger value="pricing" className="text-xs sm:text-sm font-semibold">Pricing</TabsTrigger>
                        <TabsTrigger value="coverage" className="text-xs sm:text-sm font-semibold">Coverage</TabsTrigger>
                        <TabsTrigger value="details" className="text-xs sm:text-sm font-semibold">Details</TabsTrigger>
                      </TabsList>
                    </div>

                    {/* Overview Tab */}
                    <TabsContent value="overview" className="mt-0 p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {selected.map((plan) => {
                          const logoUrl = INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"
                          const selectedCoverages = plan.premiumBreakup?.coverages?.filter(
                            c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                          ) || []
                          
                          return (
                            <div key={plan.id} className="relative rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-card to-muted/20 p-6 hover:shadow-xl transition-all">
                              {/* Remove button */}
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => onRemove(plan.id)}
                                className="absolute top-3 right-3 size-8 rounded-full hover:bg-destructive/10 hover:text-destructive"
                              >
                                <CloseIcon className="size-4" />
                              </Button>

                              {/* Logo & Insurer */}
                              <div className="flex flex-col items-center gap-3 mb-6">
                                <div className="size-16 rounded-xl bg-white border-2 shadow-md p-2 flex items-center justify-center">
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
                                  <h3 className="font-bold text-lg">{plan.insurer}</h3>
                                  <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground mt-1">
                                    <Award className="size-3.5" />
                                    <span>{plan.settlementRatio}% Claim Settlement</span>
                                  </div>
                                </div>
                              </div>

                              {/* Premium */}
                              <div className="text-center mb-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
                                <div className="text-sm text-muted-foreground mb-1">Total Premium</div>
                                <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                                  ₹{plan.price.toLocaleString()}
                                </div>
                                <div className="text-xs text-muted-foreground mt-1">per year</div>
                              </div>

                              {/* Quick Stats */}
                              <div className="space-y-3">
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/60 border">
                                  <span className="text-sm text-muted-foreground">IDV</span>
                                  <span className="font-bold">₹{(plan.idv / 100000).toFixed(2)}L</span>
                                </div>
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/60 border">
                                  <span className="text-sm text-muted-foreground">Cashless Garages</span>
                                  <span className="font-bold">{(plan.garages / 1000).toFixed(1)}K</span>
                                </div>
                                <div className="flex items-center justify-between p-3 rounded-lg bg-background/60 border">
                                  <span className="text-sm text-muted-foreground">Add-ons Selected</span>
                                  <Badge variant="secondary" className="font-bold">
                                    {selectedCoverages.length}
                                  </Badge>
                                </div>
                              </div>

                              {/* NCB Badge */}
                              {plan.premiumBreakup?.ncbPercentage && plan.premiumBreakup.ncbPercentage > 0 && (
                                <div className="mt-4 flex justify-center">
                                  <Badge className="bg-green-500/10 text-green-700 border-green-500/20 font-bold">
                                    <Zap className="size-3 mr-1" />
                                    {plan.premiumBreakup.ncbPercentage}% NCB Applied
                                  </Badge>
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </TabsContent>

                    {/* Pricing Tab */}
                    <TabsContent value="pricing" className="mt-0 p-6">
                      <div className="space-y-6">
                        {/* Premium Comparison Table */}
                        <div className="rounded-xl border bg-card overflow-hidden">
                          <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-6 py-4 border-b">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                              <TrendingUp className="size-5 text-primary" />
                              Premium Breakdown
                            </h3>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b bg-muted/30">
                                  <th className="text-left p-4 font-semibold text-sm">Component</th>
                                  {selected.map((plan) => (
                                    <th key={plan.id} className="text-center p-4 font-semibold text-sm min-w-[180px]">
                                      {plan.insurer}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-4 text-sm text-muted-foreground font-medium">IDV (Vehicle Value)</td>
                                  {selected.map((plan) => (
                                    <td key={plan.id} className="p-4 text-center font-semibold">
                                      ₹{plan.idv.toLocaleString()}
                                    </td>
                                  ))}
                                </tr>
                                {selected.some(p => p.calculatedPremium) && (
                                  <>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                      <td className="p-4 text-sm text-muted-foreground font-medium">Base Premium</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center font-semibold">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.basePremium.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                      <td className="p-4 text-sm text-muted-foreground font-medium">Add-ons Total</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center font-semibold text-primary">
                                          {plan.calculatedPremium && plan.calculatedPremium.coveragesTotal > 0 
                                            ? `+₹${plan.calculatedPremium.coveragesTotal.toLocaleString()}` 
                                            : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                      <td className="p-4 text-sm text-muted-foreground font-medium">NCB Discount</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center font-semibold text-green-600">
                                          {plan.premiumBreakup?.noClaimBonus && plan.premiumBreakup.noClaimBonus < 0 
                                            ? `−₹${Math.abs(plan.premiumBreakup.noClaimBonus).toLocaleString()}` 
                                            : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                      <td className="p-4 text-sm text-muted-foreground font-medium">Subtotal</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center font-semibold">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.subtotal.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="border-b hover:bg-muted/20 transition-colors">
                                      <td className="p-4 text-sm text-muted-foreground font-medium">GST (18%)</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center font-semibold">
                                          {plan.calculatedPremium ? `₹${plan.calculatedPremium.gst.toLocaleString()}` : "—"}
                                        </td>
                                      ))}
                                    </tr>
                                    <tr className="bg-primary/5 font-bold">
                                      <td className="p-4 text-base">Total Premium</td>
                                      {selected.map((plan) => (
                                        <td key={plan.id} className="p-4 text-center text-lg">
                                          <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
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
                      </div>
                    </TabsContent>

                    {/* Coverage Tab */}
                    <TabsContent value="coverage" className="mt-0 p-6">
                      <div className="space-y-6">
                        {/* Coverage Stats */}
                        <div className="rounded-xl border bg-card overflow-hidden">
                          <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 px-6 py-4 border-b">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                              <Shield className="size-5 text-blue-600" />
                              Coverage & Protection
                            </h3>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full">
                              <thead>
                                <tr className="border-b bg-muted/30">
                                  <th className="text-left p-4 font-semibold text-sm">Feature</th>
                                  {selected.map((plan) => (
                                    <th key={plan.id} className="text-center p-4 font-semibold text-sm min-w-[180px]">
                                      {plan.insurer}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-4 text-sm text-muted-foreground font-medium">Cashless Garages</td>
                                  {selected.map((plan) => (
                                    <td key={plan.id} className="p-4 text-center font-bold text-lg">
                                      {plan.garages.toLocaleString()}
                                    </td>
                                  ))}
                                </tr>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-4 text-sm text-muted-foreground font-medium">Claim Settlement Ratio</td>
                                  {selected.map((plan) => (
                                    <td key={plan.id} className="p-4 text-center">
                                      <Badge 
                                        variant={plan.settlementRatio >= 97 ? "default" : "secondary"}
                                        className={`font-bold text-base ${plan.settlementRatio >= 97 ? "bg-green-600" : ""}`}
                                      >
                                        {plan.settlementRatio}%
                                      </Badge>
                                    </td>
                                  ))}
                                </tr>
                                <tr className="border-b hover:bg-muted/20 transition-colors">
                                  <td className="p-4 text-sm text-muted-foreground font-medium">Add-ons Selected</td>
                                  {selected.map((plan) => {
                                    const count = plan.premiumBreakup?.coverages?.filter(
                                      c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                                    ).length || 0
                                    return (
                                      <td key={plan.id} className="p-4 text-center">
                                        <Badge variant="secondary" className="font-bold text-base px-3 py-1">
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
                        <div className="rounded-xl border bg-card overflow-hidden">
                          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 px-6 py-4 border-b">
                            <h3 className="font-bold text-lg flex items-center gap-2">
                              <Zap className="size-5 text-purple-600" />
                              Selected Add-ons Comparison
                            </h3>
                          </div>
                          <div className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                              {selected.map((plan) => {
                                const selectedCoverages = plan.premiumBreakup?.coverages?.filter(
                                  c => c.coverageAmount > 0 && plan.selectedCoverages?.includes(c.coverageCode)
                                ) || []
                                
                                return (
                                  <div key={plan.id} className="rounded-xl border-2 border-purple-500/20 bg-gradient-to-br from-purple-500/5 to-pink-500/5 p-5">
                                    <div className="flex items-center gap-3 mb-4 pb-3 border-b">
                                      <div className="size-10 rounded-lg bg-white border shadow-sm p-1.5 flex items-center justify-center">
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
                                        <h4 className="font-bold truncate">{plan.insurer}</h4>
                                        <p className="text-xs text-muted-foreground">
                                          {selectedCoverages.length} add-on{selectedCoverages.length !== 1 ? 's' : ''}
                                        </p>
                                      </div>
                                    </div>
                                    
                                    {selectedCoverages.length > 0 ? (
                                      <div className="space-y-2">
                                        {selectedCoverages.map((coverage) => {
                                          const coverageInfo = getCoverageInfo(coverage.coverageCode)
                                          return (
                                            <div 
                                              key={coverage.coverageCode}
                                              className="flex items-start gap-2 p-3 rounded-lg bg-white/50 border border-purple-500/20"
                                            >
                                              <CheckCircle2 className="size-4 text-purple-600 mt-0.5 flex-shrink-0" />
                                              <div className="flex-1 min-w-0">
                                                <div className="font-medium text-sm leading-tight">
                                                  {coverageInfo?.name || coverage.coverageCode}
                                                </div>
                                                <div className="text-xs font-bold text-purple-600 mt-1">
                                                  +₹{coverage.coverageAmount}
                                                </div>
                                              </div>
                                            </div>
                                          )
                                        })}
                                      </div>
                                    ) : (
                                      <div className="text-center py-8 text-muted-foreground text-sm">
                                        <Info className="size-8 mx-auto mb-2 opacity-50" />
                                        No add-ons selected
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    {/* Details Tab */}
                    <TabsContent value="details" className="mt-0 p-6">
                      <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          {selected.map((plan) => (
                            <div key={plan.id} className="rounded-xl border-2 bg-card p-6">
                              <div className="flex items-center gap-3 mb-6 pb-4 border-b">
                                <div className="size-12 rounded-lg bg-white border shadow-sm p-2 flex items-center justify-center">
                                  <img 
                                    src={INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"} 
                                    alt={plan.insurer} 
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      e.currentTarget.src = "/insurer-logo.jpg"
                                    }}
                                  />
                                </div>
                                <div className="flex-1">
                                  <h3 className="font-bold text-lg">{plan.insurer}</h3>
                                  <p className="text-sm text-muted-foreground">Policy Details</p>
                                </div>
                              </div>

                              <div className="space-y-4">
                                {/* What's Covered */}
                                <div>
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="size-8 rounded-lg bg-green-500/10 flex items-center justify-center">
                                      <CheckCircle2 className="size-4 text-green-600" />
                                    </div>
                                    <h4 className="font-bold text-sm">What's Covered</h4>
                                  </div>
                                  <div className="pl-10 space-y-2">
                                    {(plan.inclusions?.length
                                      ? plan.inclusions.slice(0, 5)
                                      : ["Own damage", "Third-party liability", "Personal accident cover"]
                                    ).map((item) => (
                                      <div key={item} className="flex items-start gap-2 text-sm">
                                        <div className="size-1.5 rounded-full bg-green-600 mt-1.5 flex-shrink-0" />
                                        <span className="text-muted-foreground">{item}</span>
                                      </div>
                                    ))}
                                    {plan.inclusions && plan.inclusions.length > 5 && (
                                      <div className="text-xs text-muted-foreground">
                                        +{plan.inclusions.length - 5} more inclusions
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <Separator />

                                {/* What's Not Covered */}
                                <div>
                                  <div className="flex items-center gap-2 mb-3">
                                    <div className="size-8 rounded-lg bg-orange-500/10 flex items-center justify-center">
                                      <XCircle className="size-4 text-orange-600" />
                                    </div>
                                    <h4 className="font-bold text-sm">What's Not Covered</h4>
                                  </div>
                                  <div className="pl-10 space-y-2">
                                    {(plan.exclusions?.length
                                      ? plan.exclusions.slice(0, 5)
                                      : ["Drunk driving", "Unauthorized use", "Wear and tear"]
                                    ).map((item) => (
                                      <div key={item} className="flex items-start gap-2 text-sm">
                                        <div className="size-1.5 rounded-full bg-orange-600 mt-1.5 flex-shrink-0" />
                                        <span className="text-muted-foreground">{item}</span>
                                      </div>
                                    ))}
                                    {plan.exclusions && plan.exclusions.length > 5 && (
                                      <div className="text-xs text-muted-foreground">
                                        +{plan.exclusions.length - 5} more exclusions
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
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

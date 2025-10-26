"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, CheckCircle2, XCircle, ChevronLeft, ChevronRight, Award, TrendingUp, Building2 } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import type { Plan } from "./plan-card"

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
  const [activeTab, setActiveTab] = useState("0")
  const selected = plans.filter((p) => selectedIds.includes(p.id))

  if (selectedIds.length < 2) return null

  const handlePrevious = () => {
    const currentIndex = parseInt(activeTab)
    if (currentIndex > 0) {
      setActiveTab((currentIndex - 1).toString())
    }
  }

  const handleNext = () => {
    const currentIndex = parseInt(activeTab)
    if (currentIndex < selected.length - 1) {
      setActiveTab((currentIndex + 1).toString())
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 border-t-2 border-primary/20 backdrop-blur-md bg-background/95 shadow-2xl animate-slide-up z-40">
      <div className="mx-auto max-w-screen-xl px-4 py-4">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
          <div className="flex-1 overflow-x-auto">
            <div className="flex items-stretch gap-3 pb-1">
              {selected.map((p) => (
                <div key={p.id} className="flex-shrink-0 w-[180px] rounded-xl border-2 border-primary/20 bg-card p-3 shadow-md hover:shadow-lg transition-shadow">
                  <div className="flex items-start justify-between gap-2 mb-2">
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
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button size="lg" className="shadow-glow font-bold whitespace-nowrap">
                  Compare {selectedIds.length} Plans →
                </Button>
              </DialogTrigger>
          <DialogContent className="max-w-[95vw] sm:max-w-[90vw] lg:max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col p-0">
            <DialogHeader className="border-b px-6 py-4 flex-shrink-0 bg-gradient-to-b from-muted/30 to-transparent">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-xl font-bold flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10">
                    <Shield className="size-5 text-primary" />
                  </div>
                  Compare Insurance Plans
                </DialogTitle>
                <Badge variant="secondary" className="font-semibold">
                  {selected.length} Plans
                </Badge>
              </div>
            </DialogHeader>
            
            {/* Mobile View - Tabs */}
            <div className="lg:hidden flex-1 overflow-hidden flex flex-col scrollbar-hide">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden scrollbar-hide">
                {/* Tab Navigation */}
                <div className="border-b bg-muted/20 px-3 py-2 flex-shrink-0">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handlePrevious}
                      disabled={parseInt(activeTab) === 0}
                      className="h-8 w-8 p-0 flex-shrink-0"
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <div className="flex-1 overflow-x-auto">
                      <TabsList className="h-auto bg-transparent p-0 gap-2 inline-flex">
                        {selected.map((p, idx) => (
                          <TabsTrigger
                            key={p.id}
                            value={idx.toString()}
                            className="flex-shrink-0 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground text-xs px-3 py-1.5"
                          >
                            {p.insurer}
                          </TabsTrigger>
                        ))}
                      </TabsList>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleNext}
                      disabled={parseInt(activeTab) === selected.length - 1}
                      className="h-8 w-8 p-0 flex-shrink-0"
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </div>
                </div>

                {/* Tab Content */}
                {selected.map((plan, idx) => (
                  <TabsContent key={plan.id} value={idx.toString()} className="flex-1 overflow-y-auto m-0 p-4 space-y-3 data-[state=inactive]:hidden scrollbar-hide">
                    {/* Plan Header */}
                    <div className="sticky top-0 z-10 -mx-4 -mt-4 px-4 pt-4 pb-3 bg-background/95 backdrop-blur-sm border-b mb-3">
                      <div className="flex items-center gap-3">
                        <img src="/insurer-logo.jpg" alt={plan.insurer} className="size-14 rounded-xl border-2 shadow-md" />
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-lg mb-0.5">{plan.insurer}</h3>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Award className="size-3.5" />
                            <span>{plan.settlementRatio}% Settlement</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                            ₹{(plan.price / 1000).toFixed(1)}k
                          </div>
                          <div className="text-[10px] text-muted-foreground">per year</div>
                        </div>
                      </div>
                    </div>

                    {/* Key Info Cards */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <div className="rounded-lg border bg-gradient-to-br from-primary/5 to-accent/5 p-3">
                        <div className="text-xs text-muted-foreground mb-1">IDV</div>
                        <div className="font-bold text-sm">₹{(plan.idv / 100000).toFixed(2)}L</div>
                      </div>
                      <div className="rounded-lg border bg-gradient-to-br from-blue-500/5 to-cyan-500/5 p-3">
                        <div className="text-xs text-muted-foreground mb-1">Garages</div>
                        <div className="font-bold text-sm">{plan.garages.toLocaleString()}</div>
                      </div>
                    </div>

                    {/* Pricing Breakdown */}
                    <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
                      <div className="bg-gradient-to-r from-primary/10 to-accent/10 px-3 py-2 border-b">
                        <h4 className="font-semibold text-sm">💰 Price Breakdown</h4>
                      </div>
                      <div className="p-3 space-y-2.5">
                        {plan.breakdown && (
                          <>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Base Premium</span>
                              <span className="font-semibold">₹{plan.breakdown.base.toLocaleString()}</span>
                            </div>
                            {plan.breakdown.addons > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Add-ons</span>
                                <span className="font-semibold text-blue-600">+₹{plan.breakdown.addons.toLocaleString()}</span>
                              </div>
                            )}
                            {plan.breakdown.ncb > 0 && (
                              <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">NCB ({plan.breakdown.ncbPct}%)</span>
                                <span className="font-semibold text-green-600">−₹{plan.breakdown.ncb.toLocaleString()}</span>
                              </div>
                            )}
                            <div className="h-px bg-border my-1" />
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">Subtotal</span>
                              <span className="font-semibold">₹{plan.breakdown.subtotal.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-muted-foreground">GST ({plan.breakdown.gstPct}%)</span>
                              <span className="font-semibold">+₹{plan.breakdown.gst.toLocaleString()}</span>
                            </div>
                            <div className="h-px bg-border my-1" />
                            <div className="flex justify-between text-base font-bold">
                              <span>Total</span>
                              <span className="text-primary">₹{plan.breakdown.total.toLocaleString()}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </div>

                    {/* Coverage Stats */}
                    <div className="rounded-xl border bg-card overflow-hidden shadow-sm">
                      <div className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 px-3 py-2 border-b">
                        <h4 className="font-semibold text-sm">🛡️ Coverage</h4>
                      </div>
                      <div className="p-3 space-y-2.5">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Add-ons Included</span>
                          <Badge variant="secondary">{plan.addOnsIncluded}</Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-muted-foreground">Settlement Ratio</span>
                          <Badge className={plan.settlementRatio >= 97 ? "bg-green-600" : ""}>
                            {plan.settlementRatio}%
                          </Badge>
                        </div>
                      </div>
                    </div>

                    {/* Inclusions */}
                    {plan.inclusions && plan.inclusions.length > 0 && (
                      <div className="rounded-xl border border-green-500/30 bg-card overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 px-3 py-2 border-b border-green-500/30">
                          <h4 className="font-semibold text-sm flex items-center gap-1.5">
                            <CheckCircle2 className="size-4 text-green-600" />
                            What's Covered
                          </h4>
                        </div>
                        <div className="p-3">
                          <ul className="space-y-2">
                            {plan.inclusions.slice(0, 8).map((item) => (
                              <li key={item} className="flex items-start gap-2 text-sm">
                                <CheckCircle2 className="size-4 text-green-600 mt-0.5 flex-shrink-0" />
                                <span className="leading-tight">{item}</span>
                              </li>
                            ))}
                            {plan.inclusions.length > 8 && (
                              <li className="text-xs text-muted-foreground ml-6">
                                +{plan.inclusions.length - 8} more
                              </li>
                            )}
                          </ul>
                        </div>
                      </div>
                    )}

                    {/* Exclusions */}
                    {plan.exclusions && plan.exclusions.length > 0 && (
                      <div className="rounded-xl border border-orange-500/30 bg-card overflow-hidden shadow-sm">
                        <div className="bg-gradient-to-r from-orange-500/10 to-amber-500/10 px-3 py-2 border-b border-orange-500/30">
                          <h4 className="font-semibold text-sm flex items-center gap-1.5">
                            <XCircle className="size-4 text-orange-600" />
                            What's Not Covered
                          </h4>
                        </div>
                        <div className="p-3">
                          <ul className="space-y-2">
                            {plan.exclusions.slice(0, 8).map((item) => (
                              <li key={item} className="flex items-start gap-2 text-sm">
                                <XCircle className="size-4 text-orange-600 mt-0.5 flex-shrink-0" />
                                <span className="leading-tight">{item}</span>
                              </li>
                            ))}
                            {plan.exclusions.length > 8 && (
                              <li className="text-xs text-muted-foreground ml-6">
                                +{plan.exclusions.length - 8} more
                              </li>
                            )}
                          </ul>
                        </div>
                      </div>
                    )}
                  </TabsContent>
                ))}
              </Tabs>
            </div>

            {/* Desktop View - Traditional Table Layout */}
            <div className="hidden lg:block flex-1 overflow-auto scrollbar-hide">
              <div className="p-6">
                {/* Comparison Table */}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    {/* Header Row */}
                    <thead className="sticky top-0 z-20 bg-background/95 backdrop-blur-sm">
                      <tr>
                        <th className="w-56 text-left p-4 border-r-2 border-border/60"></th>
                        {selected.map((plan) => (
                          <th key={plan.id} className="min-w-[280px] text-center p-4">
                            <div className="rounded-xl border-2 border-primary/20 bg-gradient-to-br from-card to-card/95 p-4 shadow-lg">
                              <div className="flex flex-col items-center gap-3 mb-3">
                                <img src="/insurer-logo.jpg" alt={plan.insurer} className="size-14 rounded-xl border-2 shadow-md" />
                                <div className="text-center">
                                  <h3 className="font-bold text-base mb-1">{plan.insurer}</h3>
                                  <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
                                    <Award className="size-3.5" />
                                    <span>{plan.settlementRatio}%</span>
                                  </div>
                                </div>
                              </div>
                              <div className="pt-3 border-t">
                                <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                                  ₹{plan.price.toLocaleString()}
                                </div>
                                <div className="text-xs text-muted-foreground mt-0.5">Annual Premium</div>
                              </div>
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/40">
                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2">
                          <h3 className="font-bold text-base flex items-center gap-2 px-2">
                            <TrendingUp className="size-4 text-primary" />
                            Price Breakdown
                          </h3>
                        </td>
                      </tr>
                                        {/* Price Breakdown Rows */}
                      {[
                        { label: "IDV", value: (p: Plan) => `₹${p.idv.toLocaleString()}` },
                        { label: "Base Premium", value: (p: Plan) => p.breakdown ? `₹${p.breakdown.base.toLocaleString()}` : "—", breakdown: true },
                        { label: "Add-ons", value: (p: Plan) => p.breakdown && p.breakdown.addons > 0 ? `₹${p.breakdown.addons.toLocaleString()}` : "—", breakdown: true },
                        { label: "NCB", value: (p: Plan) => p.breakdown && p.breakdown.ncb > 0 ? `₹${p.breakdown.ncb.toLocaleString()}` : "—", breakdown: true },
                        { label: "Subtotal", value: (p: Plan) => p.breakdown ? `₹${p.breakdown.subtotal.toLocaleString()}` : "—", breakdown: true },
                        { label: "GST", value: (p: Plan) => p.breakdown ? `₹${p.breakdown.gst.toLocaleString()}` : "—", breakdown: true },
                        { label: "Total", value: (p: Plan) => p.breakdown ? `₹${p.breakdown.total.toLocaleString()}` : `₹${p.price.toLocaleString()}`, highlight: true },
                      ].map((row) => (
                        <tr key={row.label} className="hover:bg-muted/30">
                          <td className="text-sm text-muted-foreground p-3 border-r-2 border-border/60 font-medium">
                            {row.label}
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className={`text-sm p-3 text-center ${row.highlight ? "font-bold text-primary" : ""}`}>
                              {row.breakdown && plan.breakdown ? row.value(plan) : !row.breakdown ? row.value(plan) : "—"}
                            </td>
                          ))}
                        </tr>
                      ))}

                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2"></td>
                      </tr>

                      {/* Coverage Section */}
                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2">
                          <h3 className="font-bold text-base flex items-center gap-2 px-2">
                            <Shield className="size-4 text-blue-600" />
                            Coverage Details
                          </h3>
                        </td>
                      </tr>
                      {[
                        { label: "Cashless Garages", value: (p: Plan) => p.garages.toLocaleString() },
                        { label: "Claim Settlement", value: (p: Plan) => `${p.settlementRatio}%`, highlight: (p: Plan) => p.settlementRatio >= 97 },
                        { label: "Add-ons Included", value: (p: Plan) => p.addOnsIncluded.toString() },
                      ].map((row) => (
                        <tr key={row.label} className="hover:bg-muted/30">
                          <td className="text-sm text-muted-foreground p-3 border-r-2 border-border/60 font-medium">
                            {row.label}
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className={`text-sm p-3 text-center ${row.highlight?.(plan) ? "font-semibold text-green-600" : ""}`}>
                              {row.value(plan)}
                            </td>
                          ))}
                        </tr>
                      ))}

                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2"></td>
                      </tr>

                      {/* Inclusions Section */}
                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2 border-t-2 border-border/60">
                          <h3 className="font-bold text-base flex items-center gap-2 px-2">
                            <CheckCircle2 className="size-4 text-green-600" />
                            What's Covered
                          </h3>
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="text-sm text-muted-foreground p-3 border-r-2 border-border/60 font-medium align-top">
                          Inclusions
                        </td>
                        {selected.map((plan) => (
                          <td key={plan.id} className="text-sm p-3 align-top">
                            {plan.inclusions && plan.inclusions.length > 0 ? (
                              <ul className="space-y-1.5">
                                {plan.inclusions.slice(0, 5).map((item) => (
                                  <li key={item} className="flex items-start gap-1.5">
                                    <CheckCircle2 className="size-3 text-green-600 mt-0.5 flex-shrink-0" />
                                    <span className="leading-tight">{item}</span>
                                  </li>
                                ))}
                                {plan.inclusions.length > 5 && (
                                  <li className="text-xs text-muted-foreground ml-5">
                                    +{plan.inclusions.length - 5} more
                                  </li>
                                )}
                              </ul>
                            ) : (
                              <div className="text-muted-foreground">—</div>
                            )}
                          </td>
                        ))}
                      </tr>

                      {/* Exclusions Section */}
                      <tr className="bg-muted/10 border-t-2 border-border/60">
                        <td colSpan={selected.length + 1} className="p-2">
                          <h3 className="font-bold text-base flex items-center gap-2 px-2">
                            <XCircle className="size-4 text-orange-600" />
                            What's Not Covered
                          </h3>
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="text-sm text-muted-foreground p-3 border-r-2 border-border/60 font-medium align-top">
                          Exclusions
                        </td>
                        {selected.map((plan) => (
                          <td key={plan.id} className="text-sm p-3 align-top">
                            {plan.exclusions && plan.exclusions.length > 0 ? (
                              <ul className="space-y-1.5">
                                {plan.exclusions.slice(0, 5).map((item) => (
                                  <li key={item} className="flex items-start gap-1.5">
                                    <XCircle className="size-3 text-orange-600 mt-0.5 flex-shrink-0" />
                                    <span className="leading-tight">{item}</span>
                                  </li>
                                ))}
                                {plan.exclusions.length > 5 && (
                                  <li className="text-xs text-muted-foreground ml-5">
                                    +{plan.exclusions.length - 5} more
                                  </li>
                                )}
                              </ul>
                            ) : (
                              <div className="text-muted-foreground">—</div>
                            )}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                </div>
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

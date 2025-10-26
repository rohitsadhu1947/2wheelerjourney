"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Shield, CheckCircle2, XCircle, Award, TrendingUp } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { ADDONS } from "@/components/addons-panel"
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
  const selected = plans.filter((p) => selectedIds.includes(p.id))

  if (selectedIds.length < 2) return null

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
            
            {/* Mobile View - Table Layout with Sticky Left Column */}
            <div className="lg:hidden flex-1 overflow-hidden flex flex-col">
              <div className="flex-1 overflow-auto">
                <table className="w-full border-collapse text-xs">
                  {/* Header Row - Sticky */}
                  <thead className="sticky top-0 z-20 bg-background shadow-sm">
                    <tr>
                      <th className="sticky left-0 z-30 bg-background w-28 p-2 border-b-2 border-r-2 border-border"></th>
                      {selected.map((plan, idx) => (
                        <th key={plan.id} className="min-w-[160px] p-2 border-b-2 border-border">
                          <div className="flex flex-col items-center gap-2">
                            <img 
                              src="/insurer-logo.jpg" 
                              alt={plan.insurer} 
                              className="size-12 rounded-lg border shadow-sm bg-white p-1"
                            />
                            <div className="text-center">
                              <div className="font-bold text-xs leading-tight">{plan.insurer}</div>
                              <div className="text-[10px] text-muted-foreground">{plan.settlementRatio}%</div>
                            </div>
                            <div className="text-base font-bold text-primary">
                              ₹{(plan.price / 1000).toFixed(1)}k
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {/* Price Breakdown Section */}
                    <tr className="bg-primary/5">
                      <td colSpan={selected.length + 1} className="sticky left-0 p-2 font-semibold text-xs">
                        💰 Price Breakdown
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                        IDV
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 text-center border-b border-border font-semibold">
                          ₹{(plan.idv / 100000).toFixed(1)}L
                        </td>
                      ))}
                    </tr>
                    {selected[0]?.breakdown && (
                      <>
                        <tr>
                          <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                            Base
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className="p-2 text-center border-b border-border">
                              {plan.breakdown ? `₹${plan.breakdown.base.toLocaleString()}` : "—"}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                            Add-ons
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className="p-2 text-center border-b border-border text-blue-600 font-medium">
                              {plan.breakdown && plan.breakdown.addons > 0 ? `+₹${plan.breakdown.addons.toLocaleString()}` : "—"}
                            </td>
                          ))}
                        </tr>
                        <tr>
                          <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                            NCB
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className="p-2 text-center border-b border-border text-green-600 font-medium">
                              {plan.breakdown && plan.breakdown.ncb > 0 ? `−₹${plan.breakdown.ncb.toLocaleString()}` : "—"}
                            </td>
                          ))}
                        </tr>
                        <tr className="bg-muted/30">
                          <td className="sticky left-0 bg-muted/30 p-2 border-r-2 border-border font-semibold">
                            Total
                          </td>
                          {selected.map((plan) => (
                            <td key={plan.id} className="p-2 text-center border-b border-border font-bold text-primary">
                              ₹{plan.breakdown?.total.toLocaleString() || plan.price.toLocaleString()}
                            </td>
                          ))}
                        </tr>
                      </>
                    )}

                    {/* Coverage Section */}
                    <tr className="bg-blue-500/5">
                      <td colSpan={selected.length + 1} className="sticky left-0 p-2 font-semibold text-xs">
                        🛡️ Coverage
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                        Garages
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 text-center border-b border-border font-semibold">
                          {(plan.garages / 1000).toFixed(1)}K
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                        Add-ons
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 text-center border-b border-border">
                          <Badge variant="secondary" className="text-[10px]">
                            {plan.addOnsIncluded}
                          </Badge>
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground">
                        Settlement
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 text-center border-b border-border">
                          <Badge 
                            variant={plan.settlementRatio >= 97 ? "default" : "secondary"}
                            className={`text-[10px] ${plan.settlementRatio >= 97 ? "bg-green-600" : ""}`}
                          >
                            {plan.settlementRatio}%
                          </Badge>
                        </td>
                      ))}
                    </tr>

                    {/* Applied Add-ons Section */}
                    <tr className="bg-purple-500/5">
                      <td colSpan={selected.length + 1} className="sticky left-0 p-2 font-semibold text-xs">
                        ⭐ Applied Add-ons
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground align-top">
                        Add-ons
                      </td>
                      {selected.map((plan) => {
                        const appliedAddons = plan.addOnsIncluded > 0 ? 
                          Object.entries(ADDONS).slice(0, plan.addOnsIncluded) : []
                        return (
                          <td key={plan.id} className="p-2 border-b border-border align-top">
                            {appliedAddons.length > 0 ? (
                              <ul className="space-y-1.5">
                                {appliedAddons.map(([key, addon]) => (
                                  <li key={key} className="text-[10px] leading-tight">
                                    <div className="font-medium">{addon.name}</div>
                                    <div className="text-primary font-semibold">₹{addon.price}</div>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <span className="text-muted-foreground text-[10px]">No add-ons</span>
                            )}
                          </td>
                        )
                      })}
                    </tr>

                    {/* Inclusions Section */}
                    <tr className="bg-green-500/5">
                      <td colSpan={selected.length + 1} className="sticky left-0 p-2 font-semibold text-xs flex items-center gap-1">
                        <CheckCircle2 className="size-3 text-green-600" />
                        What's Covered
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground align-top">
                        Inclusions
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 border-b border-border align-top">
                          {plan.inclusions && plan.inclusions.length > 0 ? (
                            <ul className="space-y-1">
                              {plan.inclusions.slice(0, 3).map((item) => (
                                <li key={item} className="flex items-start gap-1 text-[10px] leading-tight">
                                  <CheckCircle2 className="size-2.5 text-green-600 mt-0.5 flex-shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                              {plan.inclusions.length > 3 && (
                                <li className="text-[9px] text-muted-foreground ml-3">
                                  +{plan.inclusions.length - 3} more
                                </li>
                              )}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>

                    {/* Exclusions Section */}
                    <tr className="bg-orange-500/5">
                      <td colSpan={selected.length + 1} className="sticky left-0 p-2 font-semibold text-xs flex items-center gap-1">
                        <XCircle className="size-3 text-orange-600" />
                        Not Covered
                      </td>
                    </tr>
                    <tr>
                      <td className="sticky left-0 bg-background p-2 border-r-2 border-border font-medium text-muted-foreground align-top">
                        Exclusions
                      </td>
                      {selected.map((plan) => (
                        <td key={plan.id} className="p-2 border-b border-border align-top">
                          {plan.exclusions && plan.exclusions.length > 0 ? (
                            <ul className="space-y-1">
                              {plan.exclusions.slice(0, 3).map((item) => (
                                <li key={item} className="flex items-start gap-1 text-[10px] leading-tight">
                                  <XCircle className="size-2.5 text-orange-600 mt-0.5 flex-shrink-0" />
                                  <span>{item}</span>
                                </li>
                              ))}
                              {plan.exclusions.length > 3 && (
                                <li className="text-[9px] text-muted-foreground ml-3">
                                  +{plan.exclusions.length - 3} more
                                </li>
                              )}
                            </ul>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Scroll Hint */}
              <div className="flex-shrink-0 px-4 py-2 border-t bg-muted/20 text-center">
                <span className="text-[10px] text-muted-foreground">
                  ← Swipe to see more plans • {selected.length} plans selected
                </span>
              </div>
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

                      {/* Applied Add-ons Section */}
                      <tr className="bg-muted/10">
                        <td colSpan={selected.length + 1} className="p-2 border-t-2 border-border/60">
                          <h3 className="font-bold text-base flex items-center gap-2 px-2">
                            ⭐ Applied Add-ons
                          </h3>
                        </td>
                      </tr>
                      <tr className="hover:bg-muted/30">
                        <td className="text-sm text-muted-foreground p-3 border-r-2 border-border/60 font-medium align-top">
                          Add-ons
                        </td>
                        {selected.map((plan) => {
                          const appliedAddons = plan.addOnsIncluded > 0 ? 
                            Object.entries(ADDONS).slice(0, plan.addOnsIncluded) : []
                          return (
                            <td key={plan.id} className="text-sm p-3 align-top">
                              {appliedAddons.length > 0 ? (
                                <ul className="space-y-2">
                                  {appliedAddons.map(([key, addon]) => (
                                    <li key={key} className="flex flex-col gap-0.5">
                                      <span className="font-medium">{addon.name}</span>
                                      <span className="text-primary font-semibold">₹{addon.price}</span>
                                    </li>
                                  ))}
                                </ul>
                              ) : (
                                <span className="text-muted-foreground">No add-ons</span>
                              )}
                            </td>
                          )
                        })}
                      </tr>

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

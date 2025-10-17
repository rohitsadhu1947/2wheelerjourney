"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Shield, CheckCircle2, XCircle } from "lucide-react"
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
          <DialogContent className="max-w-[98vw] w-[calc(100vw-2rem)] max-h-[90vh] flex flex-col">
            <DialogHeader className="pb-4 border-b flex-shrink-0">
              <DialogTitle className="text-xl md:text-2xl font-bold flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                  <Shield className="size-5 text-primary" />
                </div>
                Plan Comparison
              </DialogTitle>
              <p className="text-sm text-muted-foreground mt-2">Compare {selected.length} plans side-by-side</p>
            </DialogHeader>
            
            <div className="overflow-auto flex-1 p-1">
              {/* Plan Headers */}
              <div className="mb-6 overflow-x-auto">
                <div className="grid gap-4" style={{ 
                  gridTemplateColumns: `180px repeat(${selected.length}, minmax(280px, 1fr))`,
                  width: '100%',
                  minWidth: 'max-content'
                }}>
                  <div className="sticky left-0 bg-background z-10 w-[180px]"></div>
                  {selected.map((p) => (
                    <div key={p.id} className="rounded-xl border-2 border-primary/20 p-4 bg-card shadow-md">
                      <div className="flex items-start gap-3 mb-3">
                        <img src="/insurer-logo.jpg" alt={p.insurer} className="size-12 rounded-lg border flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="font-bold text-base mb-1 truncate">{p.insurer}</div>
                          <div className="text-xs text-muted-foreground flex items-center gap-1">
                            <span className="text-yellow-500">{"★".repeat(Math.round(p.rating))}</span>
                            <span className="text-muted-foreground">({p.rating})</span>
                          </div>
                        </div>
                      </div>
                      <div className="pt-3 border-t">
                        <div className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                          ₹{p.price.toLocaleString()}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">Per year</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comparison Sections */}
              <div className="space-y-6">
                {/* Pricing Section */}
                <div className="rounded-xl border-2 border-border/50 overflow-x-auto bg-card">
                  <div className="bg-muted/50 px-4 py-3 border-b">
                    <h3 className="font-bold text-base">💰 Pricing Breakdown</h3>
                  </div>
                  <div className="divide-y">
                    {[
                      { label: "IDV", key: "idv", format: (v: number) => `₹${v.toLocaleString()}` },
                      { label: "Base Premium", key: "base", format: (v: number) => `₹${v.toLocaleString()}`, breakdown: true },
                      { label: "Add-ons", key: "addons", format: (v: number) => v > 0 ? `+₹${v.toLocaleString()}` : "—", breakdown: true },
                      { label: "NCB Discount", key: "ncb", format: (v: number, p?: any) => v > 0 ? `−₹${v.toLocaleString()} (${p?.breakdown?.ncbPct}%)` : "—", breakdown: true, positive: true },
                      { label: "Subtotal", key: "subtotal", format: (v: number) => `₹${v.toLocaleString()}`, breakdown: true },
                      { label: "GST", key: "gst", format: (v: number, p?: any) => `+₹${v.toLocaleString()} (${p?.breakdown?.gstPct}%)`, breakdown: true },
                      { label: "Total", key: "total", format: (v: number) => `₹${v.toLocaleString()}`, breakdown: true, bold: true },
                    ].map((row) => (
                      <div key={row.label} className="grid gap-4 p-4" style={{ 
                        gridTemplateColumns: `180px repeat(${selected.length}, minmax(280px, 1fr))`,
                        width: '100%',
                        minWidth: 'max-content'
                      }}>
                        <div className={`sticky left-0 bg-card z-10 text-sm w-[180px] ${row.bold ? "font-bold" : "text-muted-foreground"} flex items-center`}>
                          {row.label}
                        </div>
                        {selected.map((p) => (
                          <div key={p.id} className={`text-sm ${row.bold ? "font-bold text-base" : ""} ${row.positive ? "text-green-600" : ""}`}>
                            {row.breakdown && p.breakdown 
                              ? row.format(p.breakdown[row.key as keyof typeof p.breakdown] as number, p)
                              : !row.breakdown 
                              ? row.format(p[row.key as keyof typeof p] as number)
                              : "—"}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Coverage Section */}
                <div className="rounded-xl border-2 border-border/50 overflow-x-auto bg-card">
                  <div className="bg-muted/50 px-4 py-3 border-b">
                    <h3 className="font-bold text-base">🛡️ Coverage Details</h3>
                  </div>
                  <div className="divide-y">
                    {[
                      { label: "Cashless Garages", key: "garages", format: (v: number) => v.toLocaleString() },
                      { label: "Claim Settlement", key: "settlementRatio", format: (v: number) => `${v}%`, highlight: true },
                      { label: "Add-ons Included", key: "addOnsIncluded", format: (v: number) => v.toString() },
                    ].map((row) => (
                      <div key={row.label} className="grid gap-4 p-4" style={{ 
                        gridTemplateColumns: `180px repeat(${selected.length}, minmax(280px, 1fr))`,
                        width: '100%',
                        minWidth: 'max-content'
                      }}>
                        <div className="sticky left-0 bg-card z-10 text-sm text-muted-foreground w-[180px] flex items-center">
                          {row.label}
                        </div>
                        {selected.map((p) => (
                          <div key={p.id} className={`text-sm font-semibold ${row.highlight && (p[row.key as keyof typeof p] as number) >= 97 ? "text-green-600" : ""}`}>
                            {row.format(p[row.key as keyof typeof p] as number)}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Inclusions */}
                <div className="rounded-xl border-2 border-border/50 overflow-x-auto bg-card">
                  <div className="bg-green-500/10 px-4 py-3 border-b border-green-500/20">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <CheckCircle2 className="size-4 text-green-600" />
                      What's Covered
                    </h3>
                  </div>
                  <div className="grid gap-4 p-4" style={{ 
                    gridTemplateColumns: `180px repeat(${selected.length}, minmax(280px, 1fr))`,
                    width: '100%',
                    minWidth: 'max-content'
                  }}>
                    <div className="sticky left-0 bg-card z-10 text-sm text-muted-foreground font-semibold w-[180px]">
                      Inclusions
                    </div>
                    {selected.map((p) => (
                      <div key={p.id} className="text-sm">
                        <ul className="space-y-2">
                          {(p.inclusions?.slice(0, 5) || []).map((it) => (
                            <li key={it} className="flex items-start gap-2">
                              <CheckCircle2 className="size-4 text-green-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{it}</span>
                            </li>
                          ))}
                          {p.inclusions && p.inclusions.length > 5 && (
                            <li className="text-muted-foreground text-xs ml-6">+{p.inclusions.length - 5} more</li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Exclusions */}
                <div className="rounded-xl border-2 border-border/50 overflow-x-auto bg-card">
                  <div className="bg-orange-500/10 px-4 py-3 border-b border-orange-500/20">
                    <h3 className="font-bold text-base flex items-center gap-2">
                      <XCircle className="size-4 text-orange-600" />
                      What's Not Covered
                    </h3>
                  </div>
                  <div className="grid gap-4 p-4" style={{ 
                    gridTemplateColumns: `180px repeat(${selected.length}, minmax(280px, 1fr))`,
                    width: '100%',
                    minWidth: 'max-content'
                  }}>
                    <div className="sticky left-0 bg-card z-10 text-sm text-muted-foreground font-semibold w-[180px]">
                      Exclusions
                    </div>
                    {selected.map((p) => (
                      <div key={p.id} className="text-sm">
                        <ul className="space-y-2">
                          {(p.exclusions?.slice(0, 5) || []).map((it) => (
                            <li key={it} className="flex items-start gap-2">
                              <XCircle className="size-4 text-orange-600 mt-0.5 flex-shrink-0" />
                              <span className="text-sm">{it}</span>
                            </li>
                          ))}
                          {p.exclusions && p.exclusions.length > 5 && (
                            <li className="text-muted-foreground text-xs ml-6">+{p.exclusions.length - 5} more</li>
                          )}
                        </ul>
                      </div>
                    ))}
                  </div>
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

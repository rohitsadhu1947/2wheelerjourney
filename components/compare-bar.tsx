"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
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
    <div className="fixed inset-x-0 bottom-0 border-t-2 border-primary/20 glass shadow-2xl animate-slide-up z-40">
      <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center gap-4">
        <div className="flex-1 overflow-x-auto">
          <div className="flex items-center gap-3">
            {selected.map((p) => (
              <div key={p.id} className="min-w-[200px] max-w-[220px] rounded-xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 p-3 shadow-md hover-lift">
                <div className="text-sm font-bold truncate">{p.insurer}</div>
                <div className="text-xs text-muted-foreground font-semibold mt-1">₹{p.price.toLocaleString()}</div>
                <Button variant="ghost" size="sm" onClick={() => onRemove(p.id)} className="mt-2 w-full text-xs">
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="lg" className="shadow-glow font-bold whitespace-nowrap">
              Compare {selectedIds.length} Plans →
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-5xl sm:max-h-[85vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>Plan Comparison</DialogTitle>
            </DialogHeader>
            <div className="overflow-x-auto">
              <div className="max-h-[65vh] overflow-y-auto">
                {" "}
                {/* scroll area to prevent full height */}
                <table className="w-full text-sm">
                  <thead>
                    <tr>
                      <th className="text-left p-2">Feature</th>
                      {selected.map((p) => (
                        <th key={p.id} className="text-left p-2">
                          <div className="font-medium">{p.insurer}</div>
                          <div className="text-xs text-muted-foreground">₹{p.price.toLocaleString()}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-t">
                      <td className="p-2">IDV</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          ₹{p.idv.toLocaleString()}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Base premium</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `₹${p.breakdown.base.toLocaleString()}` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Add-ons</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `+ ₹${p.breakdown.addons.toLocaleString()}` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">NCB</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `− ₹${p.breakdown.ncb.toLocaleString()} (${p.breakdown.ncbPct}%)` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Discount</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `− ₹${p.breakdown.discount.toLocaleString()}` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Subtotal</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `₹${p.breakdown.subtotal.toLocaleString()}` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">GST</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.breakdown ? `+ ₹${p.breakdown.gst.toLocaleString()} (${p.breakdown.gstPct}%)` : "—"}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2 font-medium">Total</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2 font-medium">
                          {p.breakdown ? `₹${p.breakdown.total.toLocaleString()}` : `₹${p.price.toLocaleString()}`}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Cashless Garages</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.garages}
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Claim Settlement</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.settlementRatio}%
                        </td>
                      ))}
                    </tr>
                    <tr className="border-t">
                      <td className="p-2">Add-ons Included</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          {p.addOnsIncluded}
                        </td>
                      ))}
                    </tr>
                    {/* Inclusions row */}
                    <tr className="border-t align-top">
                      <td className="p-2 font-medium">Inclusions</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          <ul className="list-disc pl-5 space-y-1">
                            {(p.inclusions?.slice(0, 5) || []).map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                            {p.inclusions && p.inclusions.length > 5 && (
                              <li className="text-muted-foreground">+{p.inclusions.length - 5} more</li>
                            )}
                          </ul>
                        </td>
                      ))}
                    </tr>
                    {/* Exclusions row */}
                    <tr className="border-t align-top">
                      <td className="p-2 font-medium">Exclusions</td>
                      {selected.map((p) => (
                        <td key={p.id} className="p-2">
                          <ul className="list-disc pl-5 space-y-1">
                            {(p.exclusions?.slice(0, 5) || []).map((it) => (
                              <li key={it}>{it}</li>
                            ))}
                            {p.exclusions && p.exclusions.length > 5 && (
                              <li className="text-muted-foreground">+{p.exclusions.length - 5} more</li>
                            )}
                          </ul>
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </DialogContent>
        </Dialog>
        <Button variant="outline" onClick={onClear} className="font-semibold">
          Clear All
        </Button>
      </div>
    </div>
  )
}

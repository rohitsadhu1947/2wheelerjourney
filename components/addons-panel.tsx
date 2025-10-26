"use client"

import { useState } from "react"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

export type Addon = {
  key: string
  name: string
  price: number
  category: "collision" | "theft" | "disaster" | "personal"
  description: string
}

const DEFAULT_ADDONS: Addon[] = [
  {
    key: "zero-dep",
    name: "Zero Depreciation",
    price: 699,
    category: "collision",
    description: "Claim full cost without depreciation.",
  },
  {
    key: "engine",
    name: "Engine Protect",
    price: 499,
    category: "disaster",
    description: "Covers engine damage from water ingress, leakage.",
  },
  {
    key: "consumables",
    name: "Consumables",
    price: 199,
    category: "collision",
    description: "Covers consumables during repair.",
  },
  {
    key: "theft-r",
    name: "Return to Invoice",
    price: 799,
    category: "theft",
    description: "Get invoice value in case of total loss/theft.",
  },
  {
    key: "pa-cover",
    name: "Personal Accident",
    price: 299,
    category: "personal",
    description: "Personal accident cover for owner-driver.",
  },
  {
    key: "roadside",
    name: "Roadside Assistance",
    price: 399,
    category: "personal",
    description: "24x7 roadside assistance and towing.",
  },
  {
    key: "key-replace",
    name: "Key Replacement",
    price: 149,
    category: "theft",
    description: "Coverage for lost or stolen keys.",
  },
  {
    key: "tyre-protect",
    name: "Tyre Protection",
    price: 249,
    category: "collision",
    description: "Covers damage to tyres and rims.",
  },
  {
    key: "ncb-protect",
    name: "NCB Protection",
    price: 349,
    category: "personal",
    description: "Protects your No Claim Bonus on claims.",
  },
  {
    key: "passenger-cover",
    name: "Passenger Cover",
    price: 199,
    category: "personal",
    description: "Personal accident cover for passengers.",
  },
  {
    key: "daily-allowance",
    name: "Daily Allowance",
    price: 299,
    category: "personal",
    description: "Daily cash allowance during repairs.",
  },
  {
    key: "windscreen",
    name: "Windscreen Protection",
    price: 179,
    category: "collision",
    description: "Covers windscreen and glass damage.",
  },
]

export const ADDONS: Record<string, Addon> = Object.fromEntries(DEFAULT_ADDONS.map((a) => [a.key, a]))
export function getAddonTotal(keys: string[]) {
  return keys.reduce((sum, k) => sum + (ADDONS[k]?.price || 0), 0)
}

const BUNDLES: { label: string; keys: string[] }[] = [
  { label: "Essential", keys: ["zero-dep", "consumables"] },
  { label: "Engine + Theft", keys: ["engine", "theft-r"] },
  { label: "Personal Safety", keys: ["pa-cover"] },
]

export function AddonsPanel({
  selected,
  onChange,
}: {
  selected: string[]
  onChange: (keys: string[]) => void
}) {
  const [current, setCurrent] = useState<string[]>(selected)
  const [filter, setFilter] = useState<"all" | Addon["category"]>("all")

  const visible = DEFAULT_ADDONS.filter((a) => (filter === "all" ? true : a.category === filter))

  const toggle = (key: string) => {
    setCurrent((s) => (s.includes(key) ? s.filter((x) => x !== key) : [...s, key]))
  }

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="outline" className="h-auto flex-col items-start justify-start p-3 rounded-xl border-border bg-elevated shadow-sm hover:bg-accent/50">
          <div className="text-sm font-bold mb-1 w-full text-left">Customize Coverage</div>
          <div className="text-xs text-muted-foreground text-left">
            {current.length > 0 ? `${current.length} selected` : 'Tap to select'}
          </div>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[460px] grid grid-rows-[auto_1fr_auto] p-4 sm:p-6">
        <SheetHeader className="pb-4">
          <SheetTitle>Customize Coverage</SheetTitle>
        </SheetHeader>

        <div className="grid gap-4 overflow-y-auto pr-1 items-start">
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm" variant={filter === "all" ? "default" : "secondary"} onClick={() => setFilter("all")}>
              All
            </Button>
            <Button
              size="sm"
              variant={filter === "collision" ? "default" : "secondary"}
              onClick={() => setFilter("collision")}
            >
              Collision
            </Button>
            <Button
              size="sm"
              variant={filter === "disaster" ? "default" : "secondary"}
              onClick={() => setFilter("disaster")}
            >
              Disaster
            </Button>
            <Button size="sm" variant={filter === "theft" ? "default" : "secondary"} onClick={() => setFilter("theft")}>
              Theft
            </Button>
            <Button
              size="sm"
              variant={filter === "personal" ? "default" : "secondary"}
              onClick={() => setFilter("personal")}
            >
              Personal
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* {BUNDLES.map((b) => (
              <Button
                key={b.label}
                size="sm"
                variant="ghost"
                onClick={() => {
                  const next = Array.from(new Set([...current, ...b.keys]))
                  setCurrent(next)
                }}
                className="border border-primary/30 hover:border-primary/50 hover:bg-primary/10"
              >
                {b.label}
              </Button>
            ))} */}
            {current.length > 0 && (
              <Button size="sm" variant="outline" onClick={() => setCurrent([])}>
                Clear
              </Button>
            )}
          </div>

          <div className="grid gap-3">
            {visible.map((a) => (
              <div key={a.key} className="rounded-lg border p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{a.name}</span>
                      <span className="text-sm font-bold text-primary">₹{a.price}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">{a.description}</div>
                  </div>
                  <Switch
                    checked={current.includes(a.key)}
                    onCheckedChange={() => toggle(a.key)}
                    aria-label={`Toggle ${a.name}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t p-3 flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Selected: <span className="font-semibold text-foreground">{current.length}</span> add-ons
            <div className="text-xs mt-0.5">Prices vary by insurer</div>
          </div>
          <Button onClick={() => onChange(current)}>Apply</Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}

export function AddonsSidebar({
  selected,
  onChange,
  idvComponent,
}: {
  selected: string[]
  onChange: (keys: string[]) => void
  idvComponent?: React.ReactNode
}) {
  const [filter, setFilter] = useState<"all" | Addon["category"]>("all")

  const list = DEFAULT_ADDONS.filter((a) => (filter === "all" ? true : a.category === filter))

  const toggle = (key: string) =>
    onChange(selected.includes(key) ? selected.filter((x) => x !== key) : [...selected, key])

  return (
    <aside className="sticky top-16 space-y-3 h-fit">
      {/* IDV Adjustment (if provided) */}
      {idvComponent && (
        <div className="rounded-xl border border-border bg-elevated shadow-sm p-4">
          <div className="text-base font-bold mb-3">Vehicle Value</div>
          {idvComponent}
        </div>
      )}
      
      {/* Addons Section */}
      <div className="rounded-xl border border-border bg-elevated shadow-sm p-4">
        <div className="text-base font-bold mb-3">Customize Coverage</div>
      {/* <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" variant={filter === "all" ? "default" : "secondary"} onClick={() => setFilter("all")}>
          All
        </Button>
        <Button
          size="sm"
          variant={filter === "collision" ? "default" : "secondary"}
          onClick={() => setFilter("collision")}
        >
          Collision
        </Button>
        <Button
          size="sm"
          variant={filter === "disaster" ? "default" : "secondary"}
          onClick={() => setFilter("disaster")}
        >
          Disaster
        </Button>
        <Button size="sm" variant={filter === "theft" ? "default" : "secondary"} onClick={() => setFilter("theft")}>
          Theft
        </Button>
        <Button
          size="sm"
          variant={filter === "personal" ? "default" : "secondary"}
          onClick={() => setFilter("personal")}
        >
          Personal
        </Button>
      </div> */}
      {/* <div className="flex flex-wrap gap-2">
        {BUNDLES.map((b) => (
          <Button
            key={b.label}
            size="sm"
            variant="ghost"
            onClick={() => onChange(Array.from(new Set([...selected, ...b.keys])))}
            className="border border-primary/30 hover:border-primary/50 hover:bg-primary/10"
          >
            {b.label}
          </Button>
        ))}
      </div> */}
        <div className="grid gap-2.5 max-h-[50svh] overflow-y-auto pr-1">
        {list.map((a) => (
          <label key={a.key} className="flex items-start gap-2.5 rounded-lg border p-2.5 cursor-pointer hover:bg-muted/30 transition-colors">
            <input
              type="checkbox"
              className="mt-0.5"
              checked={selected.includes(a.key)}
              aria-label={`Toggle ${a.name}`}
              onChange={() => toggle(a.key)}
            />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-sm font-medium">{a.name}</span>
                <span className="text-sm font-bold text-primary">₹{a.price}</span>
              </div>
              <div className="text-[11px] text-muted-foreground">{a.description}</div>
            </div>
          </label>
        ))}
        </div>
        <div className="mt-2 p-3 rounded-lg bg-muted/30 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Selected add-ons:</span>
            <span className="font-semibold">{selected.length}</span>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            * Pricing varies by insurer
          </div>
        </div>
        <div className="flex gap-2">
          <Button className="flex-1" onClick={() => onChange([])} variant="outline" size="sm">
            Clear All
          </Button>
        </div>
      </div>
    </aside>
  )
}

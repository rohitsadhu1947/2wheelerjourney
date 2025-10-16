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
    name: "Theft Return to Invoice",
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
        <Button variant="outline">
          Customize Coverage
          {current.length > 0 && <Badge className="ml-2">{current.length}</Badge>}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:w-[460px] grid grid-rows-[auto_1fr_auto]">
        <SheetHeader>
          <SheetTitle>Customize Coverage</SheetTitle>
        </SheetHeader>

        <div className="py-4 grid gap-4 overflow-y-auto pr-1">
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
            {BUNDLES.map((b) => (
              <Button
                key={b.label}
                size="sm"
                variant="ghost"
                onClick={() => {
                  const next = Array.from(new Set([...current, ...b.keys]))
                  setCurrent(next)
                }}
              >
                {b.label}
              </Button>
            ))}
            {current.length > 0 && (
              <Button size="sm" variant="outline" onClick={() => setCurrent([])}>
                Clear
              </Button>
            )}
          </div>

          <div className="grid gap-4">
            {visible.map((a) => (
              <div key={a.key} className="rounded-lg border p-3">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{a.name}</div>
                    <div className="text-xs text-muted-foreground">{a.description}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium">+₹{a.price}</div>
                    <div className="text-xs text-muted-foreground capitalize">{a.category}</div>
                  </div>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-sm">Include</span>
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
          <div className="text-sm">
            Selected: <span className="font-medium">{current.length}</span> • Total +₹{getAddonTotal(current)}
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
}: {
  selected: string[]
  onChange: (keys: string[]) => void
}) {
  const [filter, setFilter] = useState<"all" | Addon["category"]>("all")

  const list = DEFAULT_ADDONS.filter((a) => (filter === "all" ? true : a.category === filter))

  const toggle = (key: string) =>
    onChange(selected.includes(key) ? selected.filter((x) => x !== key) : [...selected, key])

  return (
    <aside className="sticky top-16 grid gap-3 rounded-xl border p-4 h-fit">
      <div className="text-sm font-semibold">Customize Coverage</div>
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
        {BUNDLES.map((b) => (
          <Button
            key={b.label}
            size="sm"
            variant="ghost"
            onClick={() => onChange(Array.from(new Set([...selected, ...b.keys])))}
          >
            {b.label}
          </Button>
        ))}
      </div>
      <div className="grid gap-3 max-h-[50svh] overflow-y-auto pr-1">
        {list.map((a) => (
          <label key={a.key} className="flex items-start gap-3 rounded-lg border p-3">
            <input
              type="checkbox"
              className="mt-1"
              checked={selected.includes(a.key)}
              aria-label={`Toggle ${a.name}`}
              onChange={() => toggle(a.key)}
            />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div className="font-medium">{a.name}</div>
                <div className="text-sm font-medium">+₹{a.price}</div>
              </div>
              <div className="text-xs text-muted-foreground">{a.description}</div>
              <div className="mt-1 text-xs capitalize text-muted-foreground">{a.category}</div>
            </div>
          </label>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-sm">
        <div>Total add-ons</div>
        <div className="font-semibold">+₹{getAddonTotal(selected)}</div>
      </div>
      <div className="flex gap-2">
        <Button className="flex-1" onClick={() => onChange([])} variant="outline">
          Reset
        </Button>
        <Button
          className="flex-1"
          onClick={() => {
            /* noop for inline; state already applied */
          }}
        >
          Apply
        </Button>
      </div>
    </aside>
  )
}

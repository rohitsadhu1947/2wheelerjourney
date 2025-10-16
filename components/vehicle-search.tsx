"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

type Props = {
  onSearch: (reg: string) => void
  initial?: string
}

export function VehicleSearch({ onSearch, initial = "" }: Props) {
  const [value, setValue] = useState(initial)

  return (
    <div className="w-full flex flex-col gap-4 animate-slide-up">
      <label htmlFor="reg-input" className="text-sm font-semibold">
        Enter Vehicle Registration Number
      </label>
      <div
        className={cn(
          "flex items-center gap-3 rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-3",
          "shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300"
        )}
        aria-label="License plate styled input"
      >
        <div className="px-4 py-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 text-sm font-bold tracking-wider">
          IND
        </div>
        <Input
          id="reg-input"
          placeholder="DL01AB1234"
          value={value}
          onChange={(e) => setValue(e.target.value.toUpperCase())}
          onKeyDown={(e) => {
            if (e.key === "Enter" && value.trim()) {
              onSearch(value.trim())
            }
          }}
          className="border-0 focus-visible:ring-0 text-lg font-semibold tracking-widest uppercase bg-transparent"
          aria-describedby="reg-help"
        />
        <Button
          type="button"
          onClick={() => onSearch(value.trim())}
          aria-label="Add vehicle"
          title="Add vehicle"
          disabled={!value.trim()}
          className="px-6 font-bold"
        >
          Add →
        </Button>
      </div>
      <p id="reg-help" className="text-sm text-muted-foreground flex items-center gap-2">
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
        We&apos;ll fetch all details automatically from VAHAN database
      </p>
    </div>
  )
}

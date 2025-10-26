"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Pencil, Save, XCircle, AlertTriangle, Shield, CheckCircle2, Percent, Award } from "lucide-react"
import { cn } from "@/lib/utils"

type Vehicle = {
  regNumber: string
  regDate: string
  rto: string
  owner: string
  make: string
  model: string
  variant: string
  fuel: string
  cc: string
  year: string
  insuranceStatus: "active" | "expired" | "expiring"
  insurer?: string
  expiry?: string
  challans?: Array<{ id: string; date: string; amount: number; reason: string }>
}

function EditableRow({
  label,
  value,
  onChange,
  editing,
}: {
  label: string
  value: string
  editing: boolean
  onChange: (v: string) => void
}) {
  const display = value && value.trim().length > 0 ? value : "Test Value"
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={cn("sm:col-span-2")}>
        {editing ? (
          <Input value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <div className="font-medium">{display}</div>
        )}
      </div>
    </div>
  )
}

export function VehicleDetails({ vehicle: initial }: { vehicle: Vehicle }) {
  const router = useRouter()
  const [vehicle, setVehicle] = useState<Vehicle>(initial)
  const [editReg, setEditReg] = useState(false)
  const [editSpec, setEditSpec] = useState(false)
  const [showNCBDialog, setShowNCBDialog] = useState(false)
  const [claimMade, setClaimMade] = useState<boolean | null>(null)
  const [selectedNCB, setSelectedNCB] = useState<number | null>(null)

  const ctaLabel = useMemo(() => {
    switch (vehicle.insuranceStatus) {
      case "expired":
        return "Renew Now"
      case "active":
        return "View quotes"
      case "expiring":
        return "Renew Now"
      default:
        return "Insure Now"
    }
  }, [vehicle.insuranceStatus])

  const statusBadge = useMemo(() => {
    const map = {
      active: { label: "Active", class: "bg-[var(--color-success)] text-white" },
      expired: { label: "Expired", class: "bg-[var(--color-warning)]/20 text-[var(--color-warning)]" },
      expiring: { label: "Expiring Soon", class: "bg-[var(--color-warning)] text-black" },
    } as const
    const s = map[vehicle.insuranceStatus]
    return <Badge className={s.class}>{s.label}</Badge>
  }, [vehicle.insuranceStatus])

  const ncbOptions = [0, 20, 25, 35, 45, 50]

  const handleViewQuotes = () => {
    setShowNCBDialog(true)
    setClaimMade(null)
    setSelectedNCB(null)
  }

  const handleClaimResponse = (madeClaim: boolean) => {
    setClaimMade(madeClaim)
    if (madeClaim) {
      setSelectedNCB(0)
    }
  }

  const handleNCBSelection = (ncb: number) => {
    setSelectedNCB(ncb)
  }

  const handleContinue = () => {
    const ncbValue = claimMade ? 0 : selectedNCB
    if (ncbValue !== null) {
      localStorage.setItem("selectedNCB", JSON.stringify(ncbValue))
      localStorage.setItem("selectedVehicle", JSON.stringify(vehicle))
      setShowNCBDialog(false)
      router.push("/plans")
    }
  }

  return (
    <>
      <div className="grid gap-6 animate-slide-up">
        {/* Registration Details */}
        <Card >
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Registration Details</CardTitle>
            <div className="flex items-center gap-3">
              {statusBadge}
              {editReg ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditReg(false)} aria-label="Cancel changes">
                    <XCircle className="size-4" /> Cancel
                  </Button>
                  <Button size="sm" onClick={() => setEditReg(false)} aria-label="Save changes">
                    <Save className="size-4" /> Save
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setEditReg(true)}
                  aria-label="Edit registration details"
                >
                  <Pencil className="size-4" /> Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="grid gap-3">
            <EditableRow
              label="Registration Number"
              value={vehicle.regNumber}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, regNumber: v.toUpperCase() }))}
            />
            <EditableRow
              label="Registration Date"
              value={vehicle.regDate}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, regDate: v }))}
            />
            <EditableRow
              label="RTO Location"
              value={vehicle.rto}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, rto: v }))}
            />
            <EditableRow
              label="Owner Name"
              value={vehicle.owner}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, owner: v }))}
            />
          </CardContent>
        </Card>

        {/* Vehicle Specs */}
        <Card >
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Vehicle Specifications</CardTitle>
            {editSpec ? (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditSpec(false)}>
                  <XCircle className="size-4 mr-1" /> Cancel
                </Button>
                <Button size="sm" onClick={() => setEditSpec(false)}>
                  <Save className="size-4 mr-1" /> Save
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => setEditSpec(true)}>
                <Pencil className="size-4 mr-1" /> Edit
              </Button>
            )}
          </CardHeader>
          <CardContent className="grid gap-3">
            <EditableRow
              label="Make"
              value={vehicle.make}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, make: v }))}
            />
            <EditableRow
              label="Model"
              value={vehicle.model}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, model: v }))}
            />
            <EditableRow
              label="Variant"
              value={vehicle.variant}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, variant: v }))}
            />
            <EditableRow
              label="Fuel Type"
              value={vehicle.fuel}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, fuel: v }))}
            />
            <EditableRow
              label="CC"
              value={vehicle.cc}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, cc: v }))}
            />
            <EditableRow
              label="Manufacturing Year"
              value={vehicle.year}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, year: v }))}
            />
          </CardContent>
        </Card>

        {/* Insurance History */}
        <Card >
          <CardHeader>
            <CardTitle className="text-xl">Insurance History</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
              <div className="text-sm text-muted-foreground">Current Insurer</div>
              <div className="sm:col-span-2 font-medium">{vehicle.insurer || "Not Available"}</div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
              <div className="text-sm text-muted-foreground">Expiry Date</div>
              <div className="sm:col-span-2 font-medium">
                {vehicle.expiry ? new Date(vehicle.expiry).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                }) : "Not Available"}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
              <div className="text-sm text-muted-foreground">Status</div>
              <div className="sm:col-span-2">{statusBadge}</div>
            </div>
          </CardContent>
        </Card>

        {/* Challan Information */}
        {vehicle.challans && vehicle.challans.length > 0 && (
          <Card className="hover-lift border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl">
                <div className="p-2 rounded-lg bg-orange-500/10">
                  <AlertTriangle className="size-5 text-orange-500" aria-hidden />
                </div>
                Pending Challans
              </CardTitle>
              <Badge className="bg-orange-500 text-white font-semibold">{vehicle.challans.length} pending</Badge>
            </CardHeader>
            <CardContent className="grid gap-3">
              {vehicle.challans.map((c) => (
                <div key={c.id} className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Date:</span> {c.date}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Amount:</span> ₹{c.amount}
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-muted-foreground">Reason:</span> {c.reason}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 mt-8 pb-6">
        <div className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-6 md:p-8 shadow-lg backdrop-blur-sm">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-green-500" />
                <p className="font-semibold text-lg">Ready to View Your Quotes</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Compare plans from top insurers and find the perfect coverage for your vehicle.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="size-3" />
                <span>Secure checkout with trusted insurance providers</span>
              </div>
            </div>
            <div className="w-full md:w-auto">
              <Button 
                size="lg"
                className="w-full md:w-auto h-11 shadow-glow font-bold text-base px-8"
                onClick={handleViewQuotes}
              >
                {ctaLabel} →
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* NCB Confirmation Dialog */}
      <Dialog open={showNCBDialog} onOpenChange={setShowNCBDialog}>
        <DialogContent className="sm:max-w-[480px] border-border/50">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary to-accent">
                <Shield className="size-5 text-white" />
              </div>
              <div className="text-left">
                <DialogTitle className="text-lg">No Claim Bonus</DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  {claimMade === null ? "Tell us about your claim history" : claimMade ? "NCB not applicable" : "Select your current NCB"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {/* Question */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium">
                Did you make any claim in your existing policy?
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant={claimMade === true ? "default" : "outline"}
                  onClick={() => handleClaimResponse(true)}
                  className="h-auto py-3 px-4 justify-start"
                >
                  <div className="text-left">
                    <div className="font-semibold text-sm">Yes</div>
                    <div className="text-xs opacity-80">Made a claim</div>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={claimMade === false ? "default" : "outline"}
                  onClick={() => handleClaimResponse(false)}
                  className="h-auto py-3 px-4 justify-start"
                >
                  <div className="text-left">
                    <div className="font-semibold text-sm">No</div>
                    <div className="text-xs opacity-80">No claims</div>
                  </div>
                </Button>
              </div>
            </div>

            {/* NCB Result for Yes */}
            {claimMade === true && (
              <div className="rounded-lg border bg-muted/50 p-3.5 animate-slide-up">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-background">
                    <Percent className="size-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">Your NCB: 0%</p>
                    <p className="text-xs text-muted-foreground">
                      NCB resets to 0% when a claim is made during the policy period.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* NCB Options for No */}
            {claimMade === false && (
              <div className="space-y-2.5 animate-slide-up">
                <label className="text-sm font-medium">
                  Select your current NCB percentage
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ncbOptions.map((ncb) => (
                    <Button
                      key={ncb}
                      type="button"
                      variant={selectedNCB === ncb ? "default" : "outline"}
                      onClick={() => handleNCBSelection(ncb)}
                      className="h-12 flex-col gap-0.5"
                    >
                      <span className="text-base font-semibold">{ncb}%</span>
                      {selectedNCB === ncb && (
                        <CheckCircle2 className="size-3 opacity-80" />
                      )}
                    </Button>
                  ))}
                </div>
                {selectedNCB !== null && selectedNCB > 0 && (
                  <p className="text-xs text-muted-foreground text-center">
                    You'll get {selectedNCB}% discount on your premium
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2.5 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowNCBDialog(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleContinue}
              disabled={selectedNCB === null}
              className="flex-1"
            >
              Continue
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

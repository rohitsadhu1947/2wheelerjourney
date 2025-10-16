"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { CreditCard, Lock, Shield, CheckCircle2 } from "lucide-react"

type RazorpayPopupProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  amount: number
  planName: string
}

export function RazorpayPopup({ open, onOpenChange, amount, planName }: RazorpayPopupProps) {
  const router = useRouter()
  const [processing, setProcessing] = useState(false)
  const [cardNumber, setCardNumber] = useState("")
  const [cardName, setCardName] = useState("")
  const [expiry, setExpiry] = useState("")
  const [cvv, setCvv] = useState("")

  const handlePayment = async () => {
    setProcessing(true)
    
    // Simulate payment processing
    await new Promise((resolve) => setTimeout(resolve, 2000))
    
    // Store payment success data
    try {
      const paymentData = {
        orderId: `ORD${Date.now()}`,
        paymentId: `PAY${Date.now()}`,
        amount,
        planName,
        timestamp: new Date().toISOString(),
        status: "success",
      }
      localStorage.setItem("paymentSuccess", JSON.stringify(paymentData))
    } catch (e) {
      console.error("Failed to save payment data", e)
    }
    
    // Redirect to policy page
    router.push("/policy")
  }

  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, "")
    const chunks = cleaned.match(/.{1,4}/g) || []
    return chunks.join(" ").slice(0, 19)
  }

  const formatExpiry = (value: string) => {
    const cleaned = value.replace(/\D/g, "")
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + "/" + cleaned.slice(2, 4)
    }
    return cleaned
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent">
              <CreditCard className="size-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl">Razorpay Payment</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">Secure checkout</p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Amount Display */}
          <div className="rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Amount to pay</p>
                <p className="text-2xl font-bold text-primary">₹{amount.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="text-sm font-semibold">{planName}</p>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3" />
            <span>Secured by Razorpay • 256-bit SSL encryption</span>
          </div>

          {/* Card Details Form */}
          <div className="space-y-3">
            <div>
              <Label htmlFor="cardNumber" className="text-sm font-medium">
                Card Number
              </Label>
              <div className="relative mt-1.5">
                <Input
                  id="cardNumber"
                  placeholder="1234 5678 9012 3456"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  maxLength={19}
                  className="pr-10"
                />
                <CreditCard className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground" />
              </div>
            </div>

            <div>
              <Label htmlFor="cardName" className="text-sm font-medium">
                Cardholder Name
              </Label>
              <Input
                id="cardName"
                placeholder="John Doe"
                value={cardName}
                onChange={(e) => setCardName(e.target.value.toUpperCase())}
                className="mt-1.5"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="expiry" className="text-sm font-medium">
                  Expiry (MM/YY)
                </Label>
                <Input
                  id="expiry"
                  placeholder="12/25"
                  value={expiry}
                  onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                  maxLength={5}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label htmlFor="cvv" className="text-sm font-medium">
                  CVV
                </Label>
                <Input
                  id="cvv"
                  placeholder="123"
                  type="password"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value.replace(/\D/g, "").slice(0, 3))}
                  maxLength={3}
                  className="mt-1.5"
                />
              </div>
            </div>
          </div>

          {/* Security Notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <Shield className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-green-700 dark:text-green-400">
              Your payment information is encrypted and secure. We never store your card details.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={processing}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePayment}
              disabled={processing || !cardNumber || !cardName || !expiry || !cvv}
              className="flex-1 shadow-glow"
            >
              {processing ? (
                <>
                  <span className="inline-block animate-spin mr-2">⏳</span>
                  Processing...
                </>
              ) : (
                <>
                  <Lock className="size-4 mr-2" />
                  Pay ₹{amount.toLocaleString()}
                </>
              )}
            </Button>
          </div>

          {/* Razorpay Branding */}
          <p className="text-center text-xs text-muted-foreground">
            Powered by <span className="font-semibold text-primary">Razorpay</span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}


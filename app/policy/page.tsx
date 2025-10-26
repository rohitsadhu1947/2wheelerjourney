"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { BackgroundIllustration } from "@/components/background-illustration"
import { Shield, Download, CheckCircle2, Home, FileText, Car, Calendar, CreditCard } from "lucide-react"

type PolicyData = {
  orderId: string
  paymentId: string
  amount: number
  planName: string
  timestamp: string
  status: string
}

export default function PolicyPage() {
  const router = useRouter()
  const [paymentData, setPaymentData] = useState<PolicyData | null>(null)
  const [vehicleData, setVehicleData] = useState<any>(null)
  const [planData, setPlanData] = useState<any>(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    try {
      const payment = localStorage.getItem("paymentSuccess")
      const vehicle = localStorage.getItem("vehicle.selected")
      const checkout = localStorage.getItem("selectedCheckout")

      if (payment) {
        setPaymentData(JSON.parse(payment))
      }
      if (vehicle) {
        setVehicleData(JSON.parse(vehicle))
      }
      if (checkout) {
        const checkoutData = JSON.parse(checkout)
        setPlanData(checkoutData.plan)
      }

      // If no payment data, redirect to home
      if (!payment) {
        router.push("/")
      }
    } catch (e) {
      console.error("Failed to load payment data", e)
      router.push("/")
    }
  }, [router])

  const handleDownload = () => {
    setDownloading(true)
    setTimeout(() => {
      // Simulate PDF download
      const policyNumber = `POL${Date.now()}`
      alert(`Policy downloaded!\nPolicy Number: ${policyNumber}\n\nYour policy document has been saved.`)
      setDownloading(false)
    }, 1500)
  }

  if (!paymentData) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin size-12 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your policy...</p>
        </div>
      </main>
    )
  }

  const policyNumber = `POL${paymentData.orderId.slice(-8)}`
  const policyDate = new Date(paymentData.timestamp).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })

  return (
    <main className="min-h-screen relative overflow-hidden bg-gradient-to-br from-green-50/50 via-background to-primary/5">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none" />
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="policy" />

      {/* Success Banner */}
      <div className="relative border-b bg-gradient-to-r from-green-500 to-green-600 text-white">
        <div className="mx-auto max-w-screen-xl px-4 py-6">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-full bg-white/20 backdrop-blur-sm">
              <CheckCircle2 className="size-8" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold">Payment Successful!</h1>
              <p className="text-green-50 mt-1">
                Your insurance policy has been generated successfully
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-screen-xl px-4 py-8 md:py-12">
        <div className="grid lg:grid-cols-[1fr_400px] gap-8">
          {/* Left Side - Policy Document */}
          <div className="space-y-6">
            {/* Download Section */}
            <Card className="border-2 border-primary/20 shadow-xl">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                      <FileText className="size-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-2xl">Your Policy Document</CardTitle>
                      <p className="text-sm text-muted-foreground mt-1">
                        Policy Number: <span className="font-mono font-semibold">{policyNumber}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Policy Preview */}
                <div className="aspect-[8.5/11] rounded-xl border-2 border-border bg-white dark:bg-muted/20 p-8 shadow-inner">
                  <div className="h-full flex flex-col">
                    {/* Header */}
                    <div className="text-center border-b-2 pb-4 mb-6">
                      <div className="flex items-center justify-center gap-2 mb-2">
                        <Shield className="size-8 text-primary" />
                        <h2 className="text-2xl font-bold">SureDrive Insurance</h2>
                      </div>
                      <p className="text-sm text-muted-foreground">Motor Insurance Policy Certificate</p>
                    </div>

                    {/* Policy Details */}
                    <div className="flex-1 space-y-4 text-sm">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className="text-xs text-muted-foreground">Policy Number</p>
                          <p className="font-semibold">{policyNumber}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Issue Date</p>
                          <p className="font-semibold">{policyDate}</p>
                        </div>
                      </div>

                      {vehicleData && (
                        <>
                          <div className="pt-2 border-t">
                            <p className="text-xs text-muted-foreground mb-2">Vehicle Details</p>
                            <div className="space-y-1">
                              <p>
                                <span className="text-muted-foreground">Registration:</span>{" "}
                                <span className="font-semibold">{vehicleData.regNumber}</span>
                              </p>
                              <p>
                                <span className="text-muted-foreground">Make/Model:</span>{" "}
                                {vehicleData.make} {vehicleData.model}
                              </p>
                            </div>
                          </div>
                        </>
                      )}

                      {planData && (
                        <div className="pt-2 border-t">
                          <p className="text-xs text-muted-foreground mb-2">Coverage Details</p>
                          <div className="space-y-1">
                            <p>
                              <span className="text-muted-foreground">Plan:</span>{" "}
                              <span className="font-semibold">{planData.insurer}</span>
                            </p>
                            <p>
                              <span className="text-muted-foreground">IDV:</span> ₹
                              {planData.idv?.toLocaleString()}
                            </p>
                            <p>
                              <span className="text-muted-foreground">Premium:</span> ₹
                              {paymentData.amount.toLocaleString()}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="text-center text-xs text-muted-foreground pt-4 border-t">
                      <p>This is a computer-generated policy document</p>
                      <p className="mt-1">Valid for claim purposes</p>
                    </div>
                  </div>
                </div>

                {/* Download Button */}
                <Button
                  size="lg"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="w-full shadow-glow text-base font-bold"
                >
                  {downloading ? (
                    <>
                      <span className="inline-block animate-spin mr-2">⏳</span>
                      Generating PDF...
                    </>
                  ) : (
                    <>
                      <Download className="size-5 mr-2" />
                      Download Policy PDF
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Your policy has also been sent to your registered email address
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Right Side - Summary Cards */}
          <div className="space-y-6">
            {/* Payment Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="size-5 text-primary" />
                  Payment Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order ID</span>
                  <span className="font-mono font-medium">{paymentData.orderId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Payment ID</span>
                  <span className="font-mono font-medium">{paymentData.paymentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="font-medium">
                    {new Date(paymentData.timestamp).toLocaleString("en-IN")}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t">
                  <span className="text-muted-foreground">Amount Paid</span>
                  <span className="text-xl font-bold text-green-600">
                    ₹{paymentData.amount.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-green-500/10 border border-green-500/20">
                  <CheckCircle2 className="size-4 text-green-500" />
                  <span className="text-xs text-green-700 dark:text-green-400 font-medium">
                    Payment Verified
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Vehicle Details */}
            {vehicleData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Car className="size-5 text-primary" />
                    Vehicle Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Registration No.</span>
                    <span className="font-mono font-bold">{vehicleData.regNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Make</span>
                    <span className="font-medium">{vehicleData.make}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Model</span>
                    <span className="font-medium">{vehicleData.model}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Variant</span>
                    <span className="font-medium">{vehicleData.variant}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Fuel Type</span>
                    <span className="font-medium">{vehicleData.fuel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Year</span>
                    <span className="font-medium">{vehicleData.year}</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Policy Coverage */}
            {planData && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="size-5 text-primary" />
                    Coverage Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Insurer</span>
                    <span className="font-bold">{planData.insurer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IDV</span>
                    <span className="font-medium">₹{planData.idv?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cashless Garages</span>
                    <span className="font-medium">{planData.garages?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Claim Settlement</span>
                    <span className="font-medium text-green-600">{planData.settlementRatio}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Policy Period</span>
                    <span className="font-medium">1 Year</span>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Next Steps */}
            <Card className="border-primary/20">
              <CardHeader>
                <CardTitle className="text-lg">What's Next?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div className="flex gap-3">
                  <CheckCircle2 className="size-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Policy Activated</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      Your coverage is now active
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Calendar className="size-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">Renewal Reminder</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      We'll notify you before expiry
                    </p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Shield className="size-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium">24/7 Support</p>
                    <p className="text-muted-foreground text-xs mt-0.5">
                      Claim assistance anytime
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Bottom Home Button */}
        <div className="mt-12 flex justify-center">
          <Button asChild size="lg" className="px-12 shadow-lg">
            <Link href="/">
              <Home className="size-5 mr-2" />
              Back to Home
            </Link>
          </Button>
        </div>
      </div>
    </main>
  )
}


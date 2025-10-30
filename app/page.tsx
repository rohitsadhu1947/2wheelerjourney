import Link from "next/link"
import { Card, CardContent, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Shield, CheckCircle2, TrendingUp, Lock } from "lucide-react"

export default function Page() {
  return (
    <main className="min-h-[100svh] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-50 pointer-events-none" />
      
      {/* Gradient Overlay */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-primary/10 via-accent/10 to-transparent rounded-full blur-3xl pointer-events-none" />
      
      <header className="relative border-b backdrop-blur-md bg-background/80 sticky top-0 z-50 shadow-sm">
        <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105">
              <Shield className="size-5 text-white" aria-hidden />
            </div>
            <span className="font-bold text-lg">SureDrive</span>
          </Link>
          <nav aria-label="Support" className="flex items-center gap-6">
            <Link href="#features" className="text-sm font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
              Features
            </Link>
            <Link href="#" className="text-sm font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
              Support
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto max-w-screen-xl px-4 py-16 md:py-24">
        <Card className="border-2 overflow-hidden hover-lift animate-fade-in shadow-2xl">
          <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
            <CardContent className="p-8 md:p-12 flex flex-col justify-center space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-semibold w-fit animate-slide-up">
                <TrendingUp className="size-4" />
                Trusted by 10,000+ drivers
              </div>
              <CardTitle className="text-4xl md:text-5xl lg:text-6xl font-bold text-balance leading-tight animate-slide-up [animation-delay:100ms]">
                Protect Your{" "}
                <span className="gradient-text">Vehicle</span>
              </CardTitle>
              <p className="text-lg text-muted-foreground text-pretty leading-relaxed animate-slide-up [animation-delay:200ms]">
                Get instant quotes in minutes. Compare top insurers and customize your coverage with confidence.
              </p>
              
              {/* Trust Indicators */}
              <div className="grid grid-cols-2 gap-4 pt-4 animate-slide-up [animation-delay:300ms]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="size-5 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Instant Quotes</p>
                    <p className="text-xs text-muted-foreground">Compare in seconds</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Lock className="size-5 text-primary mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-sm">Secure & Safe</p>
                    <p className="text-xs text-muted-foreground">Bank-level encryption</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 pt-2 animate-slide-up [animation-delay:400ms]">
                <Button asChild size="lg" className="shadow-glow">
                  <Link href="/vehicle">Get Started →</Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="#features">Learn More</Link>
                </Button>
              </div>
            </CardContent>
            <div className="p-8 md:p-12 flex items-center justify-center animate-scale-in [animation-delay:500ms]">
              {/* Protection Shield Icon */}
              <div className="relative group">
                <div className="absolute -inset-8 bg-gradient-to-r from-primary to-accent rounded-full blur-3xl opacity-20 group-hover:opacity-30 transition-opacity" />
                <div className="relative p-16 rounded-3xl bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5 border border-primary/10 group-hover:border-primary/20 transition-all duration-300">
                  <Shield className="size-64 text-primary drop-shadow-2xl animate-pulse" style={{ animationDuration: '3s' }} />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </section>

      {/* Features Section */}
      <section id="features" className="relative mx-auto max-w-screen-xl px-4 py-16 md:py-20">
        <div className="text-center mb-12 space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold">Why Choose SureDrive?</h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience the modern way to insure your vehicle with transparency and ease
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 lg:gap-8">
          {[
            {
              icon: Shield,
              title: "Comprehensive Coverage",
              description: "Multiple plans from top insurers with customizable add-ons",
            },
            {
              icon: TrendingUp,
              title: "Best Prices Guaranteed",
              description: "Compare quotes instantly and save up to 30% on premiums",
            },
            {
              icon: CheckCircle2,
              title: "Quick Claims Process",
              description: "Cashless settlements at 3000+ network garages nationwide",
            },
          ].map((feature, idx) => (
            <Card key={idx} className="hover-lift p-8 text-center space-y-4 animate-fade-in" style={{ animationDelay: `${idx * 100}ms` }}>
              <div className="mx-auto w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
                <feature.icon className="size-7 text-white" />
              </div>
              <h3 className="text-xl font-bold">{feature.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </Card>
          ))}
        </div>
      </section>
    </main>
  )
}

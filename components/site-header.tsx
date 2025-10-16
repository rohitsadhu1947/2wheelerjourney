import Link from "next/link"
import { Shield } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="relative border-b backdrop-blur-md bg-background/80 sticky top-0 z-50 shadow-sm">
      <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
            <Shield className="size-5 text-white" aria-hidden />
          </div>
          <span className="font-bold text-lg">SureDrive</span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link href="/vehicle" className="text-sm font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
            My Vehicles
          </Link>
          <Link href="/plans" className="text-sm font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
            Compare Plans
          </Link>
        </nav>
      </div>
    </header>
  )
}

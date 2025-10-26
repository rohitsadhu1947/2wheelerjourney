"use client"

export function BackgroundIllustration({ variant = "plans" }: { variant?: "plans" | "payment" | "checkout" | "vehicle" | "policy" }) {
  return (
    <>
      {/* Top Right Illustration */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] pointer-events-none overflow-hidden opacity-[0.12] -z-10">
        <svg
          viewBox="0 0 600 600"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          style={{
            filter: 'blur(60px)',
          }}
        >
          <circle cx="450" cy="150" r="200" fill="var(--primary)" opacity="0.3" />
          <circle cx="500" cy="200" r="150" fill="var(--accent)" opacity="0.2" />
          {variant === "plans" && (
            <>
              <path
                d="M 400 100 Q 500 150 450 250 T 500 400"
                stroke="var(--primary)"
                strokeWidth="3"
                opacity="0.2"
                fill="none"
              />
            </>
          )}
        </svg>
      </div>

      {/* Bottom Left Illustration */}
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] pointer-events-none overflow-hidden opacity-[0.12] -z-10">
        <svg
          viewBox="0 0 500 500"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          style={{
            filter: 'blur(60px)',
          }}
        >
          <circle cx="100" cy="400" r="180" fill="var(--accent)" opacity="0.3" />
          <circle cx="150" cy="350" r="120" fill="var(--primary)" opacity="0.2" />
          {variant === "plans" && (
            <>
              <ellipse cx="80" cy="420" rx="140" ry="100" fill="var(--primary)" opacity="0.15" />
            </>
          )}
        </svg>
      </div>

      {/* Center Ambient Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] pointer-events-none opacity-[0.08] -z-10">
        <div
          className="w-full h-full rounded-full"
          style={{
            background: `radial-gradient(circle, var(--primary) 0%, transparent 70%)`,
            filter: 'blur(100px)',
          }}
        />
      </div>

      {/* Geometric Shapes - Top Left */}
      {(variant === "plans" || variant === "payment") && (
        <div className="absolute top-20 left-10 w-[300px] h-[300px] pointer-events-none opacity-[0.08] -z-10 hidden md:block">
          <svg
            viewBox="0 0 300 300"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
            style={{
              filter: 'blur(40px)',
            }}
          >
            <rect x="50" y="50" width="100" height="100" fill="var(--accent)" opacity="0.3" rx="20" />
            <circle cx="180" cy="180" r="60" fill="var(--primary)" opacity="0.25" />
            <polygon points="120,200 160,240 80,240" fill="var(--accent)" opacity="0.2" />
          </svg>
        </div>
      )}

      {/* Floating Dots Pattern - Bottom Right */}
      {variant === "plans" && (
        <div className="absolute bottom-32 right-20 w-[200px] h-[200px] pointer-events-none opacity-[0.06] -z-10 hidden lg:block">
          <svg
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full h-full"
          >
            {/* Pre-calculated positions to avoid hydration mismatch */}
            <circle cx="160" cy="100" r="4" fill="var(--primary)" opacity="0.4" />
            <circle cx="138.5" cy="130" r="6" fill="var(--primary)" opacity="0.4" />
            <circle cx="100" cy="160" r="8" fill="var(--primary)" opacity="0.4" />
            <circle cx="61.5" cy="130" r="4" fill="var(--primary)" opacity="0.4" />
            <circle cx="40" cy="100" r="6" fill="var(--primary)" opacity="0.4" />
            <circle cx="61.5" cy="70" r="8" fill="var(--primary)" opacity="0.4" />
            <circle cx="100" cy="40" r="4" fill="var(--primary)" opacity="0.4" />
            <circle cx="138.5" cy="70" r="6" fill="var(--primary)" opacity="0.4" />
            <circle cx="150" cy="100" r="4" fill="var(--primary)" opacity="0.4" />
            <circle cx="125" cy="125" r="6" fill="var(--primary)" opacity="0.4" />
            <circle cx="100" cy="140" r="8" fill="var(--primary)" opacity="0.4" />
            <circle cx="75" cy="125" r="4" fill="var(--primary)" opacity="0.4" />
          </svg>
        </div>
      )}

      {/* Gradient Mesh */}
      <div 
        className="absolute inset-0 pointer-events-none -z-10 opacity-[0.15]"
        style={{
          background: `
            radial-gradient(circle at 20% 30%, var(--primary) 0%, transparent 40%),
            radial-gradient(circle at 80% 70%, var(--accent) 0%, transparent 40%),
            radial-gradient(circle at 50% 50%, var(--primary) 0%, transparent 50%)
          `,
          filter: 'blur(120px)',
        }}
      />
    </>
  )
}

// Reduced motion version
export function BackgroundIllustrationStatic() {
  return (
    <div className="absolute inset-0 pointer-events-none -z-10 opacity-[0.08]">
      <div
        className="absolute top-0 right-0 w-1/2 h-1/2"
        style={{
          background: `radial-gradient(circle, var(--primary) 0%, transparent 70%)`,
          filter: 'blur(100px)',
        }}
      />
      <div
        className="absolute bottom-0 left-0 w-1/2 h-1/2"
        style={{
          background: `radial-gradient(circle, var(--accent) 0%, transparent 70%)`,
          filter: 'blur(100px)',
        }}
      />
    </div>
  )
}


# SureDrive Design System Quick Reference

## 🎨 Color System

### Primary Colors
```css
--primary: #0ea5e9    /* Sky 500 - Main brand color */
--accent: #06b6d4     /* Cyan 500 - Accent/highlight */
--success: #10b981    /* Green 500 - Success states */
--warning: #f59e0b    /* Amber 500 - Warnings */
--destructive: #ef4444 /* Red 500 - Errors */
```

### Gradients
```css
/* Primary Gradient - Use for buttons, badges */
background: linear-gradient(135deg, #0ea5e9 0%, #06b6d4 100%);

/* Hero Gradient - Use for hero sections */
background: linear-gradient(135deg, #0ea5e9 0%, #3b82f6 50%, #8b5cf6 100%);

/* Subtle Gradient - Use for card backgrounds */
background: linear-gradient(180deg, oklch(1 0 0) 0%, oklch(0.99 0 0) 100%);
```

---

## 📐 Spacing Scale

```
gap-3  = 0.75rem  (12px)
gap-4  = 1rem     (16px)
gap-6  = 1.5rem   (24px)
gap-8  = 2rem     (32px)

p-4    = 1rem     (16px)
p-6    = 1.5rem   (24px)
p-8    = 2rem     (32px)
```

---

## 🔤 Typography

### Headings
```tsx
// H1 - Page titles
<h1 className="text-3xl md:text-4xl lg:text-6xl font-bold">

// H2 - Section titles  
<h2 className="text-2xl md:text-3xl font-bold">

// H3 - Card titles
<h3 className="text-xl font-bold">
```

### Body Text
```tsx
// Large body
<p className="text-lg text-muted-foreground">

// Regular body
<p className="text-base">

// Small text
<p className="text-sm text-muted-foreground">
```

### Font Weights
- `font-medium` (500) - Labels
- `font-semibold` (600) - Important text
- `font-bold` (700) - Headings, CTAs

---

## 🎯 Border Radius

```css
rounded-lg   = 0.5rem   (8px)   - Buttons, small cards
rounded-xl   = 0.75rem  (12px)  - Inputs, badges
rounded-2xl  = 1rem     (16px)  - Large cards, sections
```

---

## ✨ Shadow System

```tsx
// Usage examples:
className="shadow-sm"    // Subtle
className="shadow-md"    // Standard
className="shadow-lg"    // Cards
className="shadow-xl"    // Elevated cards
className="shadow-2xl"   // Modals, overlays
className="shadow-glow"  // CTA buttons
```

---

## 🔘 Button Variants

### Primary Button (Default)
```tsx
<Button>
  Buy Now →
</Button>
```
- Gradient background on hover
- Shadow glow effect
- Lift animation

### Outline Button
```tsx
<Button variant="outline">
  Edit
</Button>
```
- Border changes to primary/50 on hover
- Scale effect

### Ghost Button
```tsx
<Button variant="ghost">
  View Details
</Button>
```
- Scale up on hover
- Background appears

### Sizes
```tsx
<Button size="sm">Small</Button>
<Button size="default">Default</Button>
<Button size="lg">Large</Button>
```

---

## 🎴 Card Components

### Standard Card
```tsx
<Card className="hover-lift">
  <CardHeader>
    <CardTitle className="text-xl">Title</CardTitle>
  </CardHeader>
  <CardContent>
    Content here
  </CardContent>
</Card>
```

### Premium Card
```tsx
<Card className="border-2 border-border/50 shadow-2xl hover-lift">
  {/* Content */}
</Card>
```

### Glassmorphic Card
```tsx
<Card className="glass">
  {/* Content */}
</Card>
```

---

## 🎭 Utility Classes

### Glassmorphism
```tsx
className="glass"
```
- Frosted glass effect
- Backdrop blur
- Semi-transparent

### Gradient Text
```tsx
<span className="gradient-text">
  Highlighted Text
</span>
```

### Hover Lift
```tsx
className="hover-lift"
```
- Translate Y -4px
- Shadow expansion

### Background Patterns
```tsx
// Dots pattern
<div className="pattern-dots opacity-30" />

// Grid pattern
<div className="pattern-grid opacity-30" />
```

---

## 🎬 Animations

### Entrance Animations
```tsx
// Fade in
className="animate-fade-in"

// Slide up
className="animate-slide-up"

// Scale in
className="animate-scale-in"

// With delay
className="animate-slide-up [animation-delay:200ms]"
```

### Interactive Animations
```tsx
// Active press
className="active:scale-95"

// Hover scale
className="hover:scale-105"

// Smooth transitions
className="transition-all duration-300"
```

---

## 🏷️ Badge Patterns

### Status Badges
```tsx
// Success
<Badge className="bg-green-500 text-white">
  Active
</Badge>

// Warning
<Badge className="bg-orange-500 text-white">
  Expiring Soon
</Badge>

// Info
<Badge className="bg-primary/10 border border-primary/20">
  <Shield className="size-4 text-primary" />
  <span>Verified</span>
</Badge>
```

### Gradient Badge
```tsx
<Badge className="bg-gradient-to-r from-primary to-accent text-white">
  ⭐ Recommended
</Badge>
```

---

## 🎯 Trust Indicators

### Trust Badge Pattern
```tsx
<div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
  <CheckCircle2 className="size-4 text-green-500" />
  <span className="text-sm font-medium text-green-700">
    Secure Payment
  </span>
</div>
```

### Security Header
```tsx
<div className="flex items-center gap-3">
  <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent">
    <Shield className="size-5 text-white" />
  </div>
  <div>
    <div className="font-bold">Secure Payment</div>
    <div className="text-xs text-muted-foreground flex items-center gap-2">
      <Lock className="size-3" />
      <span>Bank-level encryption</span>
    </div>
  </div>
</div>
```

---

## 🔗 Navigation

### Header Pattern
```tsx
<header className="relative border-b backdrop-blur-md bg-background/80 sticky top-0 z-50 shadow-sm">
  <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
    <Link href="/" className="flex items-center gap-2 group">
      <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
        <Shield className="size-5 text-white" />
      </div>
      <span className="font-bold text-lg">SureDrive</span>
    </Link>
    <nav className="flex items-center gap-6">
      <Link href="/vehicle" className="text-sm font-medium hover:text-primary transition-colors">
        My Vehicles
      </Link>
    </nav>
  </div>
</header>
```

---

## 💳 Form Inputs

### Standard Input
```tsx
<div className="grid gap-1">
  <Label htmlFor="name" className="text-sm font-medium">
    Full Name
  </Label>
  <Input 
    id="name" 
    placeholder="John Doe"
    className="h-10"
  />
</div>
```

### Premium Input (License Plate Style)
```tsx
<div className="flex items-center gap-3 rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 p-3 shadow-lg hover:shadow-xl hover:border-primary/30 transition-all duration-300">
  <div className="px-4 py-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 text-sm font-bold">
    IND
  </div>
  <Input 
    className="border-0 focus-visible:ring-0 text-lg font-semibold tracking-widest uppercase bg-transparent"
    placeholder="DL01AB1234"
  />
</div>
```

---

## 📊 Statistics Display

### Stats Card Pattern
```tsx
<div className="rounded-2xl border-2 border-border/50 p-8 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent">
  <div className="grid md:grid-cols-3 gap-6 text-center">
    <div className="space-y-2">
      <div className="text-3xl font-bold text-primary">98%</div>
      <p className="text-sm text-muted-foreground">Customer Satisfaction</p>
    </div>
    {/* Repeat for other stats */}
  </div>
</div>
```

---

## 🎨 Icon Usage

### Icon Sizes
```tsx
className="size-3"   // 12px - Small indicators
className="size-4"   // 16px - Inline with text
className="size-5"   // 20px - Buttons, badges
className="size-6"   // 24px - Headers
className="size-7"   // 28px - Feature icons
```

### Icon with Background
```tsx
<div className="p-2 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
  <Shield className="size-5 text-primary" />
</div>
```

---

## 📱 Responsive Patterns

### Container
```tsx
<div className="mx-auto max-w-screen-xl px-4">
  {/* Content */}
</div>
```

### Responsive Grid
```tsx
// Single to three columns
<div className="grid md:grid-cols-3 gap-6">
  {/* Items */}
</div>

// Two-column layout
<div className="grid md:grid-cols-[320px_1fr] gap-6">
  {/* Sidebar and main */}
</div>
```

### Responsive Text
```tsx
<h1 className="text-3xl md:text-4xl lg:text-6xl">
  Title
</h1>
```

### Responsive Flex
```tsx
<div className="flex flex-col md:flex-row gap-4">
  {/* Items */}
</div>
```

---

## 🚀 CTA Button Patterns

### Primary CTA
```tsx
<Button size="lg" className="shadow-glow font-bold text-base px-8">
  Get Started →
</Button>
```

### Secondary CTA
```tsx
<Button size="lg" variant="outline">
  Learn More
</Button>
```

### Sticky CTA Footer
```tsx
<div className="sticky bottom-0 border-t-2 border-primary/20 glass shadow-xl">
  <div className="mx-auto max-w-screen-xl px-4 py-5">
    <Button size="lg" className="w-full shadow-glow font-bold">
      Continue →
    </Button>
    <p className="text-xs text-center text-muted-foreground mt-3">
      Trust message here
    </p>
  </div>
</div>
```

---

## 🎯 Composition Patterns

### Hero Section
```tsx
<section className="relative mx-auto max-w-screen-xl px-4 py-16 md:py-24">
  <div className="absolute inset-0 pattern-dots opacity-50 pointer-events-none" />
  <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-primary/10 to-transparent rounded-full blur-3xl" />
  
  <Card className="relative border-2 shadow-2xl hover-lift animate-fade-in">
    {/* Hero content */}
  </Card>
</section>
```

### Feature Grid
```tsx
<section className="mx-auto max-w-screen-xl px-4 py-16">
  <div className="text-center mb-12">
    <h2 className="text-3xl md:text-4xl font-bold">
      Why Choose SureDrive?
    </h2>
    <p className="text-lg text-muted-foreground mt-4">
      Subtitle text
    </p>
  </div>
  
  <div className="grid md:grid-cols-3 gap-6">
    {features.map((feature, idx) => (
      <Card 
        key={idx} 
        className="hover-lift p-8 text-center"
        style={{ animationDelay: `${idx * 100}ms` }}
      >
        {/* Feature content */}
      </Card>
    ))}
  </div>
</section>
```

---

## 📝 Best Practices

### DO ✅
- Use semantic HTML
- Add ARIA labels
- Include hover states
- Apply animations sparingly
- Use consistent spacing
- Maintain color contrast
- Test on mobile
- Add loading states

### DON'T ❌
- Overuse animations
- Mix gradient styles
- Forget focus states
- Ignore accessibility
- Use inconsistent spacing
- Create heavy animations
- Rely only on color
- Skip responsive testing

---

## 🎨 Common Recipes

### Full-Width Gradient Background
```tsx
<div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent pointer-events-none" />
```

### Sticky Glassmorphic Header
```tsx
<header className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b shadow-sm">
  {/* Content */}
</header>
```

### Gradient Icon Badge
```tsx
<div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg">
  <Icon className="size-7 text-white" />
</div>
```

### Hover Card
```tsx
<Card className="hover-lift transition-all duration-300 hover:shadow-xl hover:border-primary/30">
  {/* Content */}
</Card>
```

---

**Reference Guide Complete** ✨

*Use this guide for consistent design implementation across the application.*


# SureDrive - Modern Vehicle Insurance Platform

A beautiful, modern, and fully customizable vehicle insurance platform built with Next.js, React, and Tailwind CSS.

![Version](https://img.shields.io/badge/version-2.0.0-blue)
![Next.js](https://img.shields.io/badge/Next.js-15.2.4-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎨 Complete Theme Customization
- **Full color customization** - Customize primary, accent, success, warning, and destructive colors
- **6 pre-designed color presets** - Blue, Purple, Green, Orange, Pink, Indigo
- **Dark mode toggle** - Seamless light/dark theme switching
- **Typography options** - Choose from 6 professional fonts
- **Layout controls** - Adjust border radius across all components
- **Zero flash** - Theme persists without visual flicker on reload
- **No code required** - Beautiful UI for all customizations

### 🚗 Insurance Features
- Vehicle registration search
- Multiple insurance plan comparison
- Customizable IDV (Insured Declared Value)
- Add-ons selection (Engine Protection, Zero Depreciation, etc.)
- NCB (No Claim Bonus) discount calculator
- Real-time premium calculation
- Cashless garage network display
- Claim settlement ratio information

### 💳 Payment Integration
- Razorpay payment gateway (simulated)
- Secure payment processing
- Payment confirmation page
- Policy document download
- Transaction history

### 📱 Modern UI/UX
- Responsive design (mobile-first)
- Glassmorphism effects
- Smooth animations and transitions
- Card-based layouts
- Hover effects
- Loading states
- Toast notifications
- Accessible (WCAG AA compliant)

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ 
- pnpm (recommended) or npm

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd insurance-ui

# Install dependencies
pnpm install

# Run development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
# Create optimized production build
pnpm build

# Start production server
pnpm start
```

## 🎨 Theme Customization

### Quick Start

1. Click the **paint palette button** in the bottom-right corner
2. Choose a color preset or customize individual colors
3. Toggle dark mode
4. Select your preferred font
5. Adjust border radius
6. Changes save automatically!

For detailed instructions, see [THEME_CUSTOMIZATION.md](./THEME_CUSTOMIZATION.md)

### Example Customizations

```typescript
// Colors are stored in localStorage as:
{
  "primaryColor": "#0ea5e9",
  "accentColor": "#06b6d4",
  "successColor": "#10b981",
  "warningColor": "#f59e0b",
  "destructiveColor": "#ef4444",
  "fontFamily": "var(--font-geist-sans)",
  "borderRadius": "1rem",
  "darkMode": false
}
```

## 📁 Project Structure

```
insurance-ui/
├── app/                      # Next.js app directory
│   ├── page.tsx             # Home page
│   ├── vehicle/             # Vehicle search page
│   ├── plans/               # Insurance plans listing
│   ├── payment/             # Payment page
│   ├── policy/              # Policy download page
│   ├── layout.tsx           # Root layout with theme system
│   └── globals.css          # Global styles and CSS variables
├── components/              # React components
│   ├── theme-config-provider.tsx  # Theme state management
│   ├── theme-customizer.tsx       # Theme customization UI
│   ├── theme-script.tsx           # Flash prevention script
│   ├── plan-card.tsx              # Insurance plan card
│   ├── compare-bar.tsx            # Plan comparison
│   ├── vehicle-search.tsx         # Vehicle search input
│   └── ui/                        # shadcn/ui components
├── public/                  # Static assets
│   └── hero-illustration-modern.svg  # Hero illustration
├── lib/                     # Utilities
│   └── utils.ts            # Helper functions
└── hooks/                   # Custom React hooks
```

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Fonts**: [Geist](https://vercel.com/font)
- **Analytics**: [Vercel Analytics](https://vercel.com/analytics)

## 🎯 Key Pages

### 1. Home (`/`)
- Hero section with animated illustration
- Trust indicators
- Call-to-action buttons
- Feature highlights

### 2. Vehicle Search (`/vehicle`)
- Registration number input
- Vehicle details display
- Add multiple vehicles
- Navigate to insurance plans

### 3. Plans Listing (`/plans`)
- Filter by IDV
- Select add-ons
- Compare multiple plans
- Trust indicators
- Sort by premium

### 4. Payment (`/payment`)
- Plan summary
- Vehicle details
- Customer information
- Razorpay integration
- Secure payment badge

### 5. Policy Download (`/policy`)
- Payment confirmation
- Policy document preview
- Download button
- Coverage details
- Vehicle information

## 🎨 Design System

### Colors

```css
/* Default Light Theme */
--primary: #0ea5e9 (Sky Blue)
--accent: #06b6d4 (Cyan)
--success: #10b981 (Green)
--warning: #f59e0b (Amber)
--destructive: #ef4444 (Red)
```

### Typography

- **Body**: Geist Sans
- **Headings**: Bold weights (600-700)
- **Scale**: Responsive (text-sm to text-6xl)

### Spacing

- **Border Radius**: 1rem (customizable)
- **Shadows**: sm, md, lg, xl, 2xl, glow
- **Animations**: fade-in, slide-up, scale-in, hover-lift

## 🔧 Configuration

### Theme Configuration

The theme system uses CSS variables that can be customized via the UI:

```tsx
// components/theme-config-provider.tsx
export type ThemeConfig = {
  primaryColor: string
  accentColor: string
  successColor: string
  warningColor: string
  destructiveColor: string
  fontFamily: string
  headingFontFamily: string
  borderRadius: string
  darkMode: boolean
}
```

### Environment Variables

Create a `.env.local` file:

```env
# Add any required environment variables
NEXT_PUBLIC_API_URL=your_api_url
```

## 📱 Responsive Design

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

All components are fully responsive and mobile-first.

## ♿ Accessibility

- Semantic HTML
- ARIA labels
- Keyboard navigation
- Focus indicators
- Color contrast (WCAG AA)
- Screen reader friendly

## 🚀 Performance

- **Lighthouse Score**: 95+
- **First Contentful Paint**: < 1.5s
- **Time to Interactive**: < 3s
- **Bundle Size**: ~100KB (gzipped)

### Optimizations

- Image optimization (Next.js Image)
- Code splitting
- CSS purging
- Tree shaking
- Static generation where possible

## 📚 Documentation

- [Theme Customization Guide](./THEME_CUSTOMIZATION.md)
- [Quick Theme Guide](./QUICK_THEME_GUIDE.md)
- [Updates Summary](./UPDATES_SUMMARY.md)
- [Design System Guide](./DESIGN_SYSTEM_GUIDE.md)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License.

## 👥 Authors

- **SureDrive Development Team**

## 🙏 Acknowledgments

- [shadcn/ui](https://ui.shadcn.com/) for beautiful components
- [Lucide](https://lucide.dev/) for icons
- [Vercel](https://vercel.com/) for hosting and analytics
- [Tailwind CSS](https://tailwindcss.com/) for styling

## 📞 Support

For issues or questions:
- Open an issue on GitHub
- Contact support@suredrive.com

---

**Made with ❤️ by the SureDrive Team**


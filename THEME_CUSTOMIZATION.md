# Theme Customization System

## Overview

SureDrive now features a comprehensive, user-friendly theme customization system that allows users to personalize the application's appearance without touching any code. All changes are automatically saved to localStorage and persist across sessions.

## Features

### 🎨 Color Customization
- **Primary Color**: Main brand color used for buttons, links, and accents
- **Accent Color**: Complementary color for highlights and secondary elements
- **Success Color**: Color for positive actions and confirmations
- **Warning Color**: Color for alerts and warnings
- **Destructive Color**: Color for errors and dangerous actions
- **Color Presets**: 6 pre-designed color schemes (Blue, Purple, Green, Orange, Pink, Indigo)

### 🌙 Dark Mode
- Toggle between light and dark themes
- Smooth transition between modes
- All components fully compatible with dark mode
- No flash on page load (theme is applied before render)

### ✍️ Typography
- **Font Family Selection**: Choose from 6 popular font options
  - Geist Sans (Default)
  - System UI
  - Inter
  - Segoe UI
  - Roboto
  - Open Sans
- Live preview of font changes
- Affects all text throughout the application

### 📐 Layout
- **Border Radius**: Adjust corner roundness of all components
  - None (0rem)
  - Small (0.25rem)
  - Medium (0.5rem)
  - Large (1rem) - Default
  - Extra Large (1.5rem)
- Visual preview for each option

## How to Use

### Accessing the Theme Customizer

1. Look for the **floating paint palette button** in the bottom-right corner of any page
2. Click the button to open the theme customization panel
3. The panel appears as a slide-out sheet from the right side

### Customizing Colors

**Using Presets:**
1. Navigate to the "Colors" tab
2. Click on any of the 6 color preset tiles
3. Colors are applied instantly

**Custom Colors:**
1. Navigate to the "Colors" tab
2. Click on the color picker for any color option
3. Choose your desired color from the picker
4. Alternatively, type a hex color code directly (e.g., #0ea5e9)
5. Changes are saved automatically

### Enabling Dark Mode

1. Open the theme customizer
2. In the "Colors" tab, find the "Dark Mode" toggle at the top
3. Toggle the switch to enable/disable dark mode
4. The entire app switches instantly

### Changing Typography

1. Navigate to the "Typography" tab
2. Select your preferred font from the dropdown
3. See a live preview below the selector
4. Font applies to the entire application

### Adjusting Layout

1. Navigate to the "Layout" tab
2. Select your preferred border radius from the dropdown
3. Preview each option in the grid below
4. Changes apply to all buttons, cards, inputs, and other components

### Resetting to Defaults

1. Scroll to the bottom of the theme customizer
2. Click "Reset to Default Theme"
3. All customizations are cleared and the original theme is restored

## Technical Implementation

### Architecture

```
app/layout.tsx
├── ThemeScript (prevents flash)
└── ThemeConfigProvider
    ├── ThemeCustomizer (UI)
    └── Children (app pages)
```

### Key Components

1. **ThemeConfigProvider** (`components/theme-config-provider.tsx`)
   - React Context for theme state management
   - localStorage integration for persistence
   - Real-time CSS variable updates

2. **ThemeCustomizer** (`components/theme-customizer.tsx`)
   - UI for theme customization
   - Tabbed interface (Colors, Typography, Layout)
   - Color presets and custom color pickers
   - Visual feedback with "Theme saved!" indicator

3. **ThemeScript** (`components/theme-script.tsx`)
   - Inline script that runs before React hydration
   - Prevents theme flash on page load
   - Reads from localStorage and applies theme immediately

### CSS Variables

The system dynamically updates these CSS variables:

```css
--primary          /* Primary brand color */
--accent           /* Accent color */
--color-success    /* Success state color */
--color-warning    /* Warning state color */
--destructive      /* Error/danger color */
--radius           /* Border radius */
--font-sans        /* Font family */
```

### LocalStorage Schema

Theme configuration is stored as JSON:

```json
{
  "primaryColor": "#0ea5e9",
  "accentColor": "#06b6d4",
  "successColor": "#10b981",
  "warningColor": "#f59e0b",
  "destructiveColor": "#ef4444",
  "fontFamily": "var(--font-geist-sans)",
  "headingFontFamily": "var(--font-geist-sans)",
  "borderRadius": "1rem",
  "darkMode": false
}
```

Key: `suredrive-theme`

## Benefits

✅ **No Code Required**: Users customize the app through a beautiful UI
✅ **Instant Feedback**: All changes apply in real-time
✅ **Persistent**: Theme survives page reloads and browser restarts
✅ **No Flash**: Theme is applied before the page renders
✅ **Accessible**: Works with all components and maintains WCAG contrast standards
✅ **Responsive**: Theme panel adapts to all screen sizes
✅ **Professional**: Smooth animations and polished interactions

## Browser Compatibility

- Chrome/Edge: ✅ Full support
- Firefox: ✅ Full support
- Safari: ✅ Full support
- Mobile browsers: ✅ Full support

Requires localStorage support (available in all modern browsers).

## Future Enhancements

Potential future additions:
- Font size scaling
- Animation speed controls
- Custom accent colors per component type
- Theme import/export (share themes via JSON)
- Multiple saved theme profiles
- AI-generated color schemes


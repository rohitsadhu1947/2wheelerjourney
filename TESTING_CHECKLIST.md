# Testing Checklist

Use this checklist to verify all new features are working correctly.

## ✅ Theme Customization System

### Basic Functionality
- [ ] Floating paint palette button visible in bottom-right corner
- [ ] Clicking button opens theme customizer panel from right
- [ ] Panel has three tabs: Colors, Typography, Layout
- [ ] Panel is responsive on mobile devices
- [ ] Panel can be closed by clicking outside or close button

### Colors Tab
- [ ] Dark mode toggle is visible at top
- [ ] Dark mode switch works (entire app switches theme)
- [ ] 6 color presets are displayed (Blue, Purple, Green, Orange, Pink, Indigo)
- [ ] Clicking a preset applies colors immediately
- [ ] Active preset is highlighted with border and ring
- [ ] Custom color pickers work for all 5 colors:
  - [ ] Primary Color
  - [ ] Accent Color
  - [ ] Success Color
  - [ ] Warning Color
  - [ ] Destructive Color
- [ ] Typing hex codes directly updates colors
- [ ] Color changes apply instantly across the app
- [ ] "Theme saved!" indicator appears after changes

### Typography Tab
- [ ] Font dropdown shows 6 options
- [ ] Selecting a font updates the preview below
- [ ] Font applies to entire application immediately
- [ ] Preview shows heading and body text samples

### Layout Tab
- [ ] Border radius dropdown shows 5 options (None to Extra Large)
- [ ] Selecting radius updates the preview grid
- [ ] Selected option is highlighted
- [ ] Radius applies to all buttons, cards, inputs immediately
- [ ] Preview boxes show actual border radius

### Persistence
- [ ] Make theme changes and reload page - changes persist
- [ ] Close browser completely and reopen - theme still applied
- [ ] No flash of default theme on page load
- [ ] Dark mode state persists across reloads
- [ ] Open DevTools Console - no hydration errors

### Reset Functionality
- [ ] "Reset to Default Theme" button is visible
- [ ] Clicking reset restores all defaults
- [ ] "Theme saved!" indicator appears after reset
- [ ] All customizations are cleared
- [ ] Dark mode is disabled

## ✅ Compare Plans Popup

### Desktop View (> 768px)
- [ ] Select 2-3 plans for comparison
- [ ] Click "Compare X Plans" button
- [ ] Dialog opens at full screen (90vh)
- [ ] All columns are properly sized (250-300px)
- [ ] Text is readable (not too small)
- [ ] Horizontal scroll works smoothly
- [ ] Label column is sticky on left
- [ ] Plan headers show insurer logo and rating
- [ ] All comparison sections visible:
  - [ ] Coverage & Features
  - [ ] Pricing Breakdown
  - [ ] What's Covered
  - [ ] What's Not Covered
- [ ] Close button works

### Mobile View (< 768px)
- [ ] Dialog is full width
- [ ] Text size is appropriate (xs/md breakpoints)
- [ ] Horizontal scroll is smooth
- [ ] All content is readable
- [ ] No layout breaks or overlaps
- [ ] Touch scrolling works well

### Content Accuracy
- [ ] IDV values match selected plans
- [ ] Premium amounts are correct
- [ ] Add-ons pricing is accurate
- [ ] NCB discounts display properly
- [ ] GST calculation is shown
- [ ] Total amounts are correct
- [ ] Garage counts are accurate
- [ ] Settlement ratios are correct
- [ ] Inclusions list is complete
- [ ] Exclusions list is complete

## ✅ Hero Illustration

### Visual Quality
- [ ] New illustration loads on home page
- [ ] SVG is crisp and clear (not pixelated)
- [ ] Colors match theme
- [ ] Gradients render smoothly
- [ ] Shield has glow effect
- [ ] Car details are visible (windows, wheels, mirrors)
- [ ] Floating badges are present (Insurance, Secure, Fast)
- [ ] Sparkles animate subtly

### Responsiveness
- [ ] Illustration scales on mobile
- [ ] Maintains aspect ratio
- [ ] No layout breaks around illustration
- [ ] Gradient blur background visible
- [ ] Hover effect works (glow increases)

## ✅ Overall Application

### Performance
- [ ] Pages load quickly (< 2s)
- [ ] Theme changes are instant
- [ ] No lag when scrolling
- [ ] Animations are smooth
- [ ] Build completes without errors
- [ ] No console errors in DevTools

### Cross-Browser Testing
- [ ] Chrome/Edge: All features work
- [ ] Firefox: All features work
- [ ] Safari: All features work
- [ ] Mobile Safari: All features work
- [ ] Mobile Chrome: All features work

### Accessibility
- [ ] Keyboard navigation works
- [ ] Tab order is logical
- [ ] Focus indicators are visible
- [ ] ARIA labels present
- [ ] Color contrast is sufficient
- [ ] Screen reader friendly (if available)

## ✅ Edge Cases

### Theme System
- [ ] localStorage is full - graceful fallback
- [ ] Invalid hex codes - validation/prevention
- [ ] Very long font names - no UI breaks
- [ ] Rapid theme changes - no performance issues
- [ ] Clear localStorage manually - defaults apply

### Compare Popup
- [ ] Compare only 1 plan - handles gracefully
- [ ] Compare 5+ plans - scrolls horizontally
- [ ] Missing plan data - shows fallback
- [ ] Very long plan names - truncates properly
- [ ] Mobile landscape orientation - still usable

---

## 🐛 If You Find Issues

1. Open browser DevTools (F12)
2. Check Console tab for errors
3. Note the specific steps to reproduce
4. Check Network tab for failed requests
5. Try in a different browser
6. Clear cache and try again

---

## ✨ All Tests Passing?

If all checkboxes are ticked, you're good to go! 🎉

**Congratulations on your beautifully themed insurance application!**


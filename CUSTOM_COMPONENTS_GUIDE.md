# 🎨 Custom Components Guide

## Overview

All form components in the application use **custom themed components** - NO plain HTML elements allowed. This ensures consistent styling, theme integration, and better user experience.

## Available Custom Components

### ✅ Form Input Components

| Component | Import From | Usage | Theme Features |
|-----------|-------------|-------|----------------|
| **Input** | `@/components/ui/input` | Text, email, number, etc. | Focus ring, validation states, theme colors |
| **Textarea** | `@/components/ui/textarea` | Multi-line text | Auto-resize, theme styling |
| **Select** | `@/components/ui/select` | Dropdown selection | Radix UI, searchable, themed |
| **Checkbox** | `@/components/ui/checkbox` | Boolean input | Radix UI, animated check |
| **RadioGroup** | `@/components/ui/radio-group` | Single choice | Radix UI, themed indicators |
| **Switch** | `@/components/ui/switch` | Toggle | Radix UI, smooth animation |
| **DatePicker** | `@/components/ui/date-picker` | Date selection | Calendar popup, IST timezone |
| **Calendar** | `@/components/ui/calendar` | Date selection UI | react-day-picker, themed |
| **Slider** | `@/components/ui/slider` | Range input | Radix UI, smooth drag |

### ✅ Layout & Display Components

| Component | Import From | Usage |
|-----------|-------------|-------|
| **Button** | `@/components/ui/button` | All button types |
| **Card** | `@/components/ui/card` | Content containers |
| **Badge** | `@/components/ui/badge` | Status indicators |
| **Label** | `@/components/ui/label` | Form labels |
| **Separator** | `@/components/ui/separator` | Visual dividers |
| **Tabs** | `@/components/ui/tabs` | Tab navigation |

### ✅ Overlay Components

| Component | Import From | Usage |
|-----------|-------------|-------|
| **Dialog** | `@/components/ui/dialog` | Modal dialogs |
| **Popover** | `@/components/ui/popover` | Floating content |
| **Tooltip** | `@/components/ui/tooltip` | Hover hints |
| **Sheet** | `@/components/ui/sheet` | Slide-in panels |
| **AlertDialog** | `@/components/ui/alert-dialog` | Confirmation dialogs |
| **Drawer** | `@/components/ui/drawer` | Bottom drawers |

### ✅ Feedback Components

| Component | Import From | Usage |
|-----------|-------------|-------|
| **Toast** | `@/components/ui/sonner` | Toast notifications |
| **Alert** | `@/components/ui/alert` | Alert messages |
| **Progress** | `@/components/ui/progress` | Progress bars |
| **Spinner** | `@/components/ui/spinner` | Loading indicators |
| **Skeleton** | `@/components/ui/skeleton` | Loading placeholders |

## Usage Examples

### 1. Text Input

❌ **WRONG - Plain HTML**
```tsx
<input type="text" className="..." />
```

✅ **CORRECT - Custom Component**
```tsx
import { Input } from '@/components/ui/input'

<Input 
  type="text" 
  placeholder="Enter text"
  value={value}
  onChange={(e) => setValue(e.target.value)}
/>
```

### 2. Dropdown Select

❌ **WRONG - Plain HTML**
```tsx
<select>
  <option>Option 1</option>
  <option>Option 2</option>
</select>
```

✅ **CORRECT - Custom Component**
```tsx
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

<Select value={value} onValueChange={setValue}>
  <SelectTrigger>
    <SelectValue placeholder="Select option" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="option1">Option 1</SelectItem>
    <SelectItem value="option2">Option 2</SelectItem>
  </SelectContent>
</Select>
```

### 3. Checkbox

❌ **WRONG - Plain HTML**
```tsx
<input type="checkbox" checked={checked} />
```

✅ **CORRECT - Custom Component**
```tsx
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

<div className="flex items-center space-x-2">
  <Checkbox 
    id="terms" 
    checked={checked}
    onCheckedChange={setChecked}
  />
  <Label htmlFor="terms">Accept terms</Label>
</div>
```

### 4. Radio Group

❌ **WRONG - Plain HTML**
```tsx
<input type="radio" name="option" value="1" />
<input type="radio" name="option" value="2" />
```

✅ **CORRECT - Custom Component**
```tsx
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

<RadioGroup value={value} onValueChange={setValue}>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option1" id="opt1" />
    <Label htmlFor="opt1">Option 1</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="option2" id="opt2" />
    <Label htmlFor="opt2">Option 2</Label>
  </div>
</RadioGroup>
```

### 5. Date Picker

❌ **WRONG - Plain HTML**
```tsx
<input type="date" value={date} />
```

✅ **CORRECT - Custom Component**
```tsx
import { DatePicker } from '@/components/ui/date-picker'

<DatePicker 
  value={date} 
  onChange={setDate}
  placeholder="Select date"
/>
```

### 6. Textarea

❌ **WRONG - Plain HTML**
```tsx
<textarea rows={4} />
```

✅ **CORRECT - Custom Component**
```tsx
import { Textarea } from '@/components/ui/textarea'

<Textarea 
  placeholder="Enter description"
  value={value}
  onChange={(e) => setValue(e.target.value)}
  rows={4}
/>
```

### 7. Switch/Toggle

❌ **WRONG - Plain HTML**
```tsx
<input type="checkbox" role="switch" />
```

✅ **CORRECT - Custom Component**
```tsx
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

<div className="flex items-center space-x-2">
  <Switch 
    id="airplane-mode" 
    checked={enabled}
    onCheckedChange={setEnabled}
  />
  <Label htmlFor="airplane-mode">Airplane Mode</Label>
</div>
```

### 8. Range Slider

❌ **WRONG - Plain HTML**
```tsx
<input type="range" min={0} max={100} />
```

✅ **CORRECT - Custom Component**
```tsx
import { Slider } from '@/components/ui/slider'

<Slider 
  value={[value]}
  onValueChange={([v]) => setValue(v)}
  min={0}
  max={100}
  step={1}
/>
```

## DatePicker Component

### Basic Usage

```tsx
import { DatePicker } from '@/components/ui/date-picker'

<DatePicker 
  value={regDate}  // YYYY-MM-DD format
  onChange={(date) => setRegDate(date)}
  placeholder="Select registration date"
/>
```

### With Constraints

```tsx
<DatePicker 
  value={expiryDate}
  onChange={setExpiryDate}
  placeholder="Select expiry date"
  fromDate={new Date()}  // Minimum date
  toDate={addYears(new Date(), 5)}  // Maximum date
/>
```

### Date Range Picker

```tsx
import { DateRangePicker } from '@/components/ui/date-picker'

<DateRangePicker 
  from={startDate}
  to={endDate}
  onFromChange={setStartDate}
  onToChange={setEndDate}
  placeholderFrom="Start date"
  placeholderTo="End date"
/>
```

## Form Patterns

### Pattern 1: Editable Field with DatePicker

```tsx
import { DatePicker } from '@/components/ui/date-picker'
import { formatDateDisplay, isoToDisplayDash } from '@/lib/utils/date'

// View Mode
{!editing && (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
    <div className="text-sm text-muted-foreground">Date</div>
    <div className="sm:col-span-2 font-medium">
      {formatDateDisplay(date)}  {/* DD MMM YYYY */}
    </div>
  </div>
)}

// Edit Mode
{editing && (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
    <div className="text-sm text-muted-foreground">Date</div>
    <div className="sm:col-span-2">
      <DatePicker 
        value={date} 
        onChange={setDate}
        placeholder="Select date"
      />
    </div>
  </div>
)}
```

### Pattern 2: Form with Select

```tsx
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

<Select value={vehicleType} onValueChange={setVehicleType}>
  <SelectTrigger className="w-full">
    <SelectValue placeholder="Select vehicle type" />
  </SelectTrigger>
  <SelectContent>
    <SelectItem value="2W">Two Wheeler</SelectItem>
    <SelectItem value="4W">Four Wheeler</SelectItem>
  </SelectContent>
</Select>
```

### Pattern 3: Form with Radio Group

```tsx
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'

<RadioGroup value={coverage} onValueChange={setCoverage}>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="comprehensive" id="comprehensive" />
    <Label htmlFor="comprehensive">Comprehensive</Label>
  </div>
  <div className="flex items-center space-x-2">
    <RadioGroupItem value="third-party" id="third-party" />
    <Label htmlFor="third-party">Third Party Only</Label>
  </div>
</RadioGroup>
```

### Pattern 4: Form with Checkboxes

```tsx
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'

<div className="space-y-2">
  {addons.map((addon) => (
    <div key={addon.id} className="flex items-center space-x-2">
      <Checkbox 
        id={addon.id}
        checked={selectedAddons.includes(addon.id)}
        onCheckedChange={(checked) => {
          if (checked) {
            setSelectedAddons([...selectedAddons, addon.id])
          } else {
            setSelectedAddons(selectedAddons.filter(id => id !== addon.id))
          }
        }}
      />
      <Label htmlFor={addon.id}>{addon.name}</Label>
    </div>
  ))}
</div>
```

## Styling & Theming

### All components support theme variables:

```css
/* Components automatically use these CSS variables */
--background
--foreground
--primary
--primary-foreground
--secondary
--accent
--muted
--muted-foreground
--border
--input
--ring
--destructive
```

### Custom Styling with cn()

```tsx
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

<Input 
  className={cn(
    "additional-class",
    error && "border-destructive"
  )}
/>
```

## Validation States

All form components support validation states:

```tsx
<Input 
  aria-invalid={!!error}
  className={error ? "border-destructive" : ""}
/>
```

## Component Features

### Input Component
- ✅ Focus ring animation
- ✅ Validation states (error, success)
- ✅ Disabled state
- ✅ Theme-aware colors
- ✅ File input styling

### Select Component
- ✅ Searchable dropdown
- ✅ Keyboard navigation
- ✅ Grouped options
- ✅ Custom trigger styling
- ✅ Portal rendering

### DatePicker Component
- ✅ Calendar popup
- ✅ IST timezone (UTC+5:30)
- ✅ DD-MM-YYYY display
- ✅ YYYY-MM-DD storage
- ✅ Min/max date constraints
- ✅ Keyboard navigation

### Checkbox/Radio Components
- ✅ Radix UI primitives
- ✅ Animated state changes
- ✅ Keyboard accessible
- ✅ Theme-aware indicators
- ✅ Focus states

## Migration Checklist

### ❌ Remove These

- [ ] `<input type="text">` → Use `<Input />`
- [ ] `<input type="email">` → Use `<Input type="email" />`
- [ ] `<input type="number">` → Use `<Input type="number" />`
- [ ] `<input type="date">` → Use `<DatePicker />`
- [ ] `<input type="checkbox">` → Use `<Checkbox />`
- [ ] `<input type="radio">` → Use `<RadioGroup />` + `<RadioGroupItem />`
- [ ] `<select>` → Use `<Select />` + components
- [ ] `<textarea>` → Use `<Textarea />`
- [ ] `<input type="range">` → Use `<Slider />`
- [ ] `<button>` → Use `<Button />`

### ✅ Use These Instead

```tsx
// Text inputs
import { Input } from '@/components/ui/input'

// Dropdowns
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

// Date inputs
import { DatePicker } from '@/components/ui/date-picker'

// Checkboxes
import { Checkbox } from '@/components/ui/checkbox'

// Radio buttons
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'

// Multi-line text
import { Textarea } from '@/components/ui/textarea'

// Toggles
import { Switch } from '@/components/ui/switch'

// Range inputs
import { Slider } from '@/components/ui/slider'

// Buttons
import { Button } from '@/components/ui/button'
```

## Best Practices

1. **Always use custom components** - No plain HTML form elements
2. **Use Label component** - For accessibility
3. **Include placeholder** - Guide users
4. **Add validation states** - Show errors clearly
5. **Use theme variables** - Don't hardcode colors
6. **Follow patterns** - Consistent across app
7. **Test accessibility** - Keyboard navigation, screen readers
8. **Handle loading states** - Disable during submission

## Summary

### 🚫 DO NOT USE
- Plain HTML `<input>`, `<select>`, `<textarea>`, `<button>`
- Hardcoded styles
- Browser default form elements

### ✅ ALWAYS USE
- Custom themed components from `/components/ui/`
- Theme variables
- Consistent patterns

**All form inputs MUST use custom themed components. NO plain HTML. Period. 🎨✅**


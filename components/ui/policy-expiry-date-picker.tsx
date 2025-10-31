'use client'

import * as React from 'react'
import { CalendarIcon } from 'lucide-react'
import { format, parse, addMonths, isValid } from 'date-fns'

import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'

interface PolicyExpiryDatePickerProps {
  value?: string // YYYY-MM-DD format
  onChange: (date: string) => void
  registrationDate?: string // YYYY-MM-DD format for calculating min date
  placeholder?: string
  className?: string
}

export function PolicyExpiryDatePicker({
  value,
  onChange,
  registrationDate,
  placeholder = 'DD/MM/YYYY',
  className,
}: PolicyExpiryDatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState('')

  // Calculate date constraints
  const minDate = React.useMemo(() => {
    if (registrationDate) {
      try {
        const regDate = new Date(registrationDate)
        return new Date(regDate.getFullYear(), 0, 1) // Start of registration year
      } catch {
        return new Date(1950, 0, 1)
      }
    }
    return new Date(1950, 0, 1)
  }, [registrationDate])

  const maxDate = React.useMemo(() => {
    return addMonths(new Date(), 3) // 3 months from today
  }, [])

  // Convert YYYY-MM-DD to DD/MM/YYYY for display
  const formatDateForDisplay = (dateStr: string) => {
    if (!dateStr) return ''
    try {
      const date = new Date(dateStr)
      if (isValid(date)) {
        return format(date, 'dd/MM/yyyy')
      }
    } catch {
      return ''
    }
    return ''
  }

  // Convert DD/MM/YYYY to YYYY-MM-DD for storage
  const formatDateForStorage = (displayDate: string) => {
    if (!displayDate) return ''
    try {
      const parts = displayDate.split('/')
      if (parts.length === 3) {
        const [day, month, year] = parts
        if (day.length === 2 && month.length === 2 && year.length === 4) {
          const date = parse(displayDate, 'dd/MM/yyyy', new Date())
          if (isValid(date)) {
            return format(date, 'yyyy-MM-dd')
          }
        }
      }
    } catch {
      return ''
    }
    return ''
  }

  // Update input value when value prop changes
  React.useEffect(() => {
    setInputValue(formatDateForDisplay(value || ''))
  }, [value])

  // Handle manual input with auto-formatting
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value.replace(/[^\d]/g, '') // Remove non-digits

    // Auto-add slashes
    if (newValue.length >= 2) {
      newValue = newValue.slice(0, 2) + '/' + newValue.slice(2)
    }
    if (newValue.length >= 5) {
      newValue = newValue.slice(0, 5) + '/' + newValue.slice(5, 9)
    }

    setInputValue(newValue)

    // If complete date, validate and update
    if (newValue.length === 10) {
      const storageDate = formatDateForStorage(newValue)
      if (storageDate) {
        const date = new Date(storageDate)
        // Validate against min/max
        if (date >= minDate && date <= maxDate) {
          onChange(storageDate)
        }
      }
    }
  }

  // Handle blur - validate complete input
  const handleInputBlur = () => {
    if (inputValue.length === 10) {
      const storageDate = formatDateForStorage(inputValue)
      if (storageDate) {
        const date = new Date(storageDate)
        // Validate against min/max
        if (date >= minDate && date <= maxDate) {
          onChange(storageDate)
        } else {
          // Reset to previous valid value or empty
          setInputValue(formatDateForDisplay(value || ''))
        }
      } else {
        // Invalid date format
        setInputValue(formatDateForDisplay(value || ''))
      }
    } else if (inputValue.length > 0 && inputValue.length < 10) {
      // Incomplete date
      setInputValue(formatDateForDisplay(value || ''))
    }
  }

  // Handle calendar selection
  const handleCalendarSelect = (date: Date | undefined) => {
    if (date) {
      const storageDate = format(date, 'yyyy-MM-dd')
      onChange(storageDate)
      setOpen(false)
    }
  }

  const selectedDate = value ? new Date(value) : undefined

  return (
    <div className={cn('flex gap-2', className)}>
      <Input
        type="text"
        placeholder={placeholder}
        value={inputValue}
        onChange={handleInputChange}
        onBlur={handleInputBlur}
        maxLength={10}
        className="flex-1"
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="icon"
            className={cn(
              !value && 'text-muted-foreground'
            )}
          >
            <CalendarIcon className="h-4 w-4" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleCalendarSelect}
            disabled={(date) => date < minDate || date > maxDate}
            defaultMonth={selectedDate || new Date()}
            captionLayout="dropdown"
            fromDate={minDate}
            toDate={maxDate}
            startMonth={minDate}
            endMonth={maxDate}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  )
}


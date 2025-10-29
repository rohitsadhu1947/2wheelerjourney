'use client'

import * as React from 'react'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { formatDateDisplay, parseDate, toISODate } from '@/lib/utils/date'

export interface DatePickerProps {
  value?: string | Date | null
  onChange?: (date: string | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
  disabledDays?: (date: Date) => boolean
  fromDate?: Date
  toDate?: Date
  fromYear?: number
  toYear?: number
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'Pick a date',
  disabled = false,
  className,
  disabledDays,
  fromDate,
  toDate,
  fromYear = 1900,
  toYear = 2100,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [currentMonth, setCurrentMonth] = React.useState<Date>(() => {
    if (value) {
      const parsed = typeof value === 'string' ? parseDate(value) : value
      return parsed || new Date()
    }
    return new Date()
  })

  // Parse the value to a Date object
  const selectedDate = React.useMemo(() => {
    if (!value) return undefined
    const parsed = typeof value === 'string' ? parseDate(value) : value
    return parsed || undefined
  }, [value])

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      const isoDate = toISODate(date)
      onChange?.(isoDate)
      setOpen(false)
    } else {
      onChange?.(undefined)
    }
  }

  // Generate year options
  const years = React.useMemo(() => {
    const yearArray = []
    for (let year = toYear; year >= fromYear; year--) {
      yearArray.push(year)
    }
    return yearArray
  }, [fromYear, toYear])

  // Generate month options
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  const handleMonthChange = (month: string) => {
    const newDate = new Date(currentMonth)
    newDate.setMonth(parseInt(month))
    setCurrentMonth(newDate)
  }

  const handleYearChange = (year: string) => {
    const newDate = new Date(currentMonth)
    newDate.setFullYear(parseInt(year))
    setCurrentMonth(newDate)
  }

  const handlePreviousMonth = () => {
    const newDate = new Date(currentMonth)
    newDate.setMonth(newDate.getMonth() - 1)
    setCurrentMonth(newDate)
  }

  const handleNextMonth = () => {
    const newDate = new Date(currentMonth)
    newDate.setMonth(newDate.getMonth() + 1)
    setCurrentMonth(newDate)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            'h-9 w-full justify-start text-left font-normal shadow-xs',
            !selectedDate && 'text-muted-foreground',
            disabled && 'cursor-not-allowed opacity-50',
            className,
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {selectedDate ? formatDateDisplay(selectedDate) : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="p-3 space-y-3">
          {/* Month and Year Selectors */}
          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={handlePreviousMonth}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex gap-2 flex-1">
              <Select
                value={currentMonth.getMonth().toString()}
                onValueChange={handleMonthChange}
              >
                <SelectTrigger className="h-8 flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((month, index) => (
                    <SelectItem key={index} value={index.toString()}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select
                value={currentMonth.getFullYear().toString()}
                onValueChange={handleYearChange}
              >
                <SelectTrigger className="h-8 w-24">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map((year) => (
                    <SelectItem key={year} value={year.toString()}>
                      {year}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button
              variant="outline"
              size="icon"
              className="h-7 w-7"
              onClick={handleNextMonth}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>

          {/* Calendar */}
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleSelect}
            month={currentMonth}
            onMonthChange={setCurrentMonth}
            disabled={disabledDays}
            fromDate={fromDate}
            toDate={toDate}
            initialFocus
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}

// Date Range Picker Component
export interface DateRangePickerProps {
  from?: string | Date | null
  to?: string | Date | null
  onFromChange?: (date: string | undefined) => void
  onToChange?: (date: string | undefined) => void
  placeholderFrom?: string
  placeholderTo?: string
  disabled?: boolean
  className?: string
}

export function DateRangePicker({
  from,
  to,
  onFromChange,
  onToChange,
  placeholderFrom = 'From date',
  placeholderTo = 'To date',
  disabled = false,
  className,
}: DateRangePickerProps) {
  return (
    <div className={cn('grid gap-2', className)}>
      <DatePicker
        value={from}
        onChange={onFromChange}
        placeholder={placeholderFrom}
        disabled={disabled}
        toDate={to ? (typeof to === 'string' ? parseDate(to) || undefined : to) : undefined}
      />
      <DatePicker
        value={to}
        onChange={onToChange}
        placeholder={placeholderTo}
        disabled={disabled}
        fromDate={from ? (typeof from === 'string' ? parseDate(from) || undefined : from) : undefined}
      />
    </div>
  )
}


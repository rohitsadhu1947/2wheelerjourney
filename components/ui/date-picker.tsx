'use client'

import * as React from 'react'
import { CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Calendar } from '@/components/ui/calendar'
import { Input } from '@/components/ui/input'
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
  allowManualInput?: boolean
  error?: string
}

// Helper function to parse DD/MM/YYYY format
function parseDDMMYYYY(dateStr: string): Date | null {
  const parts = dateStr.split('/')
  if (parts.length !== 3) return null
  
  const day = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10)
  const year = parseInt(parts[2], 10)
  
  if (isNaN(day) || isNaN(month) || isNaN(year)) return null
  if (day < 1 || day > 31 || month < 1 || month > 12) return null
  
  const date = new Date(year, month - 1, day)
  
  // Verify the date is valid
  if (date.getDate() !== day || date.getMonth() !== month - 1 || date.getFullYear() !== year) {
    return null
  }
  
  return date
}

// Helper function to format Date to DD/MM/YYYY
function formatDDMMYYYY(date: Date): string {
  const day = date.getDate().toString().padStart(2, '0')
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export function DatePicker({
  value,
  onChange,
  placeholder = 'DD/MM/YYYY',
  disabled = false,
  className,
  disabledDays,
  fromDate,
  toDate,
  fromYear = 1900,
  toYear = 2100,
  allowManualInput = true,
  error,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const [inputValue, setInputValue] = React.useState('')
  const [inputError, setInputError] = React.useState<string | undefined>(error)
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

  // Update input value when selected date changes
  React.useEffect(() => {
    if (selectedDate) {
      setInputValue(formatDDMMYYYY(selectedDate))
      setInputError(undefined)
    } else {
      setInputValue('')
    }
  }, [selectedDate])

  // Update error from props
  React.useEffect(() => {
    setInputError(error)
  }, [error])

  const validateAndSetDate = (dateStr: string) => {
    if (!dateStr.trim()) {
      onChange?.(undefined)
      setInputError(undefined)
      return
    }

    const parsedDate = parseDDMMYYYY(dateStr)
    
    if (!parsedDate) {
      setInputError('Invalid date format. Use DD/MM/YYYY')
      return
    }

    // Check if date is within allowed range
    if (fromDate && parsedDate < fromDate) {
      setInputError(`Date must be after ${formatDDMMYYYY(fromDate)}`)
      return
    }

    if (toDate && parsedDate > toDate) {
      setInputError(`Date must be before ${formatDDMMYYYY(toDate)}`)
      return
    }

    // Check custom disabled days
    if (disabledDays && disabledDays(parsedDate)) {
      setInputError('This date is not available')
      return
    }

    const isoDate = toISODate(parsedDate)
    onChange?.(isoDate)
    setInputError(undefined)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setInputValue(value)

    // Only validate when input has enough characters
    if (value.length === 10) {
      validateAndSetDate(value)
    } else {
      setInputError(undefined)
    }
  }

  const handleInputBlur = () => {
    if (inputValue) {
      validateAndSetDate(inputValue)
    }
  }

  const handleSelect = (date: Date | undefined) => {
    if (date) {
      const isoDate = toISODate(date)
      onChange?.(isoDate)
      setOpen(false)
      setInputError(undefined)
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

  // Check if navigation should be disabled
  const isPreviousMonthDisabled = React.useMemo(() => {
    if (!fromDate) return false
    const previousMonth = new Date(currentMonth)
    previousMonth.setMonth(previousMonth.getMonth() - 1)
    return previousMonth < new Date(fromDate.getFullYear(), fromDate.getMonth(), 1)
  }, [currentMonth, fromDate])

  const isNextMonthDisabled = React.useMemo(() => {
    if (!toDate) return false
    const nextMonth = new Date(currentMonth)
    nextMonth.setMonth(nextMonth.getMonth() + 1)
    return nextMonth > new Date(toDate.getFullYear(), toDate.getMonth(), 1)
  }, [currentMonth, toDate])

  // Filter available months based on current year and date range
  const availableMonths = React.useMemo(() => {
    const currentYear = currentMonth.getFullYear()
    return months.map((month, index) => {
      const isDisabled = 
        (fromDate && currentYear === fromDate.getFullYear() && index < fromDate.getMonth()) ||
        (toDate && currentYear === toDate.getFullYear() && index > toDate.getMonth())
      return { name: month, index, isDisabled }
    })
  }, [currentMonth, fromDate, toDate, months])

  if (allowManualInput) {
    return (
      <div className="space-y-1">
        <div className="relative">
          <Input
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            placeholder={placeholder}
            disabled={disabled}
            className={cn(
              'pr-10',
              inputError && 'border-destructive focus-visible:ring-destructive',
              className
            )}
            maxLength={10}
          />
          <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                disabled={disabled}
              >
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="p-3 space-y-3">
                {/* Month and Year Selectors */}
                <div className="flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-7 w-7"
                    onClick={handlePreviousMonth}
                    disabled={isPreviousMonthDisabled}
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
                        {availableMonths.map(({ name, index, isDisabled }) => (
                          <SelectItem 
                            key={index} 
                            value={index.toString()}
                            disabled={isDisabled}
                          >
                            {name}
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
                    disabled={isNextMonthDisabled}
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
        </div>
        {inputError && (
          <p className="text-xs text-destructive">{inputError}</p>
        )}
      </div>
    )
  }

  // Calendar-only mode (legacy behavior)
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
              disabled={isPreviousMonthDisabled}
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
                  {availableMonths.map(({ name, index, isDisabled }) => (
                    <SelectItem 
                      key={index} 
                      value={index.toString()}
                      disabled={isDisabled}
                    >
                      {name}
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
              disabled={isNextMonthDisabled}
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


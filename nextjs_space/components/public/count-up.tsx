'use client'

import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'

export function CountUp({
  value,
  duration = 1500,
  prefix = '',
  suffix = '',
  format,
}: {
  value: number
  duration?: number
  prefix?: string
  suffix?: string
  format?: 'rupiah' | 'number'
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '-40px' })
  const [display, setDisplay] = useState(0)

  useEffect(() => {
    if (!inView) return
    let raf = 0
    const start = performance.now()
    const safeValue = value ?? 0
    const tick = (t: number) => {
      const progress = Math.min((t - start) / duration, 1)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(eased * safeValue))
      if (progress < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [inView, value, duration])

  const text =
    format === 'rupiah'
      ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(display)
      : display.toLocaleString('id-ID')
  return (
    <span ref={ref}>
      {prefix}{text}{suffix}
    </span>
  )
}

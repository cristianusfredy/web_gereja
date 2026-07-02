'use client'

import Link from 'next/link'
import Image from 'next/image'
import { motion } from 'framer-motion'
import { CalendarDays, ArrowRight, Users } from 'lucide-react'

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <Image
          src="https://cdn.abacus.ai/images/5fa7d081-a54c-44f2-ba10-1864bb746b2f.png"
          alt="Interior Gereja St. Fransiskus Xaverius dengan cahaya menembus jendela"
          fill
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 hero-overlay" />
      </div>

      <div className="relative mx-auto max-w-[1200px] px-4 sm:px-6 py-28 sm:py-36">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="max-w-2xl"
        >
          <span className="inline-flex items-center rounded-full bg-primary/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-primary-foreground shadow-[var(--shadow-sm)]">
            Sistem Informasi Digital Gereja
          </span>
          <h1 className="mt-6 font-serif-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.05] tracking-tight text-white text-balance">
            Gereja St. Fransiskus Xaverius
            <span className="mt-2 block text-primary" style={{ color: 'hsl(38 80% 62%)' }}>Negeri Mertani</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed" style={{ color: 'rgba(255,255,255,0.9)' }}>
            Pusat informasi umat, wadah komunitas OMK, dan transparansi keuangan gereja — dirancang dengan kasih dan kehati-hatian.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/jadwal"
              className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-md)] transition-all duration-fast hover:opacity-90 hover:shadow-[var(--shadow-lg)]"
            >
              <CalendarDays className="h-4 w-4" /> Lihat Jadwal Misa <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/omk"
              className="inline-flex items-center gap-2 rounded-md bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm ring-1 ring-white/30 transition-all duration-fast hover:bg-white/20"
            >
              <Users className="h-4 w-4" /> Agenda OMK
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

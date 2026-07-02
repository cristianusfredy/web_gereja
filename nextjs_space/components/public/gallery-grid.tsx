'use client'

import Image from 'next/image'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

type Item = { id: string; title: string; description: string | null; category: string | null; url: string }

export function GalleryGrid({ items }: { items: Item[] }) {
  const cats = ['Semua', ...Array.from(new Set((items ?? []).map((i) => i.category).filter(Boolean) as string[]))]
  const [active, setActive] = useState('Semua')
  const [selected, setSelected] = useState<Item | null>(null)

  const filtered = active === 'Semua' ? items : (items ?? []).filter((i) => i.category === active)

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {cats.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${active === c ? 'bg-primary text-primary-foreground shadow-[var(--shadow-sm)]' : 'bg-secondary text-secondary-foreground hover:bg-secondary/70'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="mt-10 rounded-lg bg-secondary/50 p-8 text-center text-muted-foreground">Belum ada foto pada kategori ini.</p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {filtered.map((item, i) => (
            <motion.button
              key={item.id}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 4) * 0.05 }}
              onClick={() => setSelected(item)}
              className="group relative aspect-[4/3] overflow-hidden rounded-lg bg-muted shadow-[var(--shadow-sm)] text-left"
            >
              <Image src={item.url} alt={item.title} fill className="object-cover transition-transform duration-slow group-hover:scale-110" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="absolute bottom-0 left-0 right-0 p-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <p className="text-sm font-semibold text-white line-clamp-1">{item.title}</p>
                {item.category && <p className="text-xs text-white/80">{item.category}</p>}
              </div>
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
            onClick={() => setSelected(null)}
          >
            <button className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20" onClick={() => setSelected(null)}><X className="h-6 w-6" /></button>
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="relative max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-lg bg-card"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="relative aspect-video bg-muted">
                <Image src={selected.url} alt={selected.title} fill className="object-contain" />
              </div>
              <div className="p-5">
                <h3 className="font-serif-display text-xl font-semibold text-foreground">{selected.title}</h3>
                {selected.description && <p className="mt-1 text-sm text-muted-foreground">{selected.description}</p>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

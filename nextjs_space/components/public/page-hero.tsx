import { Reveal } from './reveal'

export function PageHero({ title, subtitle, highlight }: { title: string; subtitle: string; highlight?: string }) {
  return (
    <section className="bg-accent text-accent-foreground">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-16 sm:py-20">
        <Reveal>
          <h1 className="font-serif-display text-4xl sm:text-5xl font-bold tracking-tight text-balance">
            {title}{highlight && <span className="text-primary" style={{ color: 'hsl(38 80% 62%)' }}> {highlight}</span>}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-accent-foreground/85 leading-relaxed">{subtitle}</p>
        </Reveal>
      </div>
    </section>
  )
}

import { Mochi } from '../components/Mochi'

/** Stand-in until each page is built from its design in designs/pages. */
export function Placeholder({ title, design }: { title: string; design: string }) {
  return (
    <section className="mx-auto mt-6 max-w-md rounded-card border-[3px] border-ink bg-pink-cream p-8 text-center shadow-hard">
      <div className="flex justify-center">
        <Mochi size={96} />
      </div>
      <h1 className="mt-2 text-3xl text-pink-deep">{title}</h1>
      <p className="mt-2 font-pixel text-sm text-plum">coming soon · design: {design}</p>
    </section>
  )
}

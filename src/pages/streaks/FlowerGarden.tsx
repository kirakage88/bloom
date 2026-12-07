import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { FlowerDrawing } from '../../components/flower/Flower'
import { LabelPill, PaperCard } from '../../components/PaperCard'
import { Island } from '../../components/garden/Island'
import { LAND } from '../../components/garden/land'
import { place, sizeFor } from '../../components/garden/place'
import { islandSpots, type GardenFlower } from '../../lib/garden'

const hintFor = ({ flower }: GardenFlower) =>
  flower.next
    ? `${flower.next.daysLeft} more ${flower.next.daysLeft === 1 ? 'day' : 'days'} to ${flower.next.name}`
    : 'fully grown ♡'

/** One little round hill with every active habit's flower planted on it. */
export function FlowerGarden({ flowers }: { flowers: GardenFlower[] }) {
  const { search } = useLocation()
  const [picked, setPicked] = useState<string | null>(null)
  const chosen = flowers.find((f) => f.habit.id === picked)
  const spots = islandSpots(flowers.length)
  const bloomed = flowers.filter((f) => f.flower.stage === 'bloom').length

  return (
    <PaperCard labelledBy="flowers-heading" ribbon="#F4A6C6" tabs={4}>
      <LabelPill>my habits</LabelPill>
      <h2 id="flowers-heading" className="mt-2 text-[30px] font-normal leading-[1.1]">
        flower garden
      </h2>
      <p className="mt-0.5 text-base font-bold text-[#3E5199]">
        flowers grow with your best streak: bud at 7 days, full bloom at 30
      </p>

      <div className="mt-3 rounded-3xl bg-gradient-to-b from-[#D9E5FF] to-[#FFF4F8] px-1 py-2">
        <div className="relative mx-auto w-full max-w-[600px]" style={{ aspectRatio: `${LAND.width} / ${LAND.height}` }}>
          <Island />
          {flowers.map((f, i) => (
            <button
              key={f.habit.id}
              type="button"
              aria-pressed={picked === f.habit.id}
              aria-label={`${f.habit.name}: ${f.flower.name}`}
              title={f.habit.name}
              onClick={() => setPicked(picked === f.habit.id ? null : f.habit.id)}
              // The stem's foot (88.6% down the drawing) sits on the spot.
              className="absolute min-w-[44px] -translate-x-1/2 -translate-y-[88.6%] rounded-2xl"
              style={{ ...place(spots[i]), width: `${sizeFor(flowers.length)}%` }}
            >
              <span className="flower-grow block" style={{ animationDelay: `${Math.min(i, 12) * 60}ms` }}>
                {/* Staggered so the garden does not sway as one block. */}
                <span className="flower-sway block" style={{ animationDelay: `${900 + (i % 5) * 400}ms` }}>
                  <span className={`block origin-bottom transition-transform [&>svg]:h-auto [&>svg]:w-full ${picked === f.habit.id ? 'scale-125' : ''}`}>
                    <FlowerDrawing kind={f.habit.flower ?? 'smile'} stage={f.flower.stage} color={f.habit.color} ground={false} />
                  </span>
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>

      <div aria-live="polite" className="mt-3 text-center">
        {flowers.length === 0 ? (
          <p className="text-base font-bold text-wine">
            your hill is empty.{' '}
            <Link to={`/habits/new${search}`} className="inline-flex items-center font-extrabold">
              plant a habit
            </Link>{' '}
            and its flower grows here ♡
          </p>
        ) : chosen ? (
          <>
            <p className="text-lg font-extrabold text-ink">{chosen.habit.name}</p>
            <p className="text-sm font-bold text-[#3E5199]">
              {chosen.flower.name} · best streak {chosen.best} · {hintFor(chosen)}
            </p>
            <Link to={`/habits/${chosen.habit.id}${search}`} className="inline-flex items-center text-[15px] font-extrabold">
              open habit →
            </Link>
          </>
        ) : (
          <p className="text-sm font-bold text-[#3E5199]">
            {flowers.length} {flowers.length === 1 ? 'flower' : 'flowers'} · {bloomed} in full bloom · tap one to see it
          </p>
        )}
      </div>
    </PaperCard>
  )
}

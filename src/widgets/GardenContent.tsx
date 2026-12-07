import { FlowerDrawing } from '../components/flower/Flower'
import { Island } from '../components/garden/Island'
import { LAND } from '../components/garden/land'
import { place, sizeFor } from '../components/garden/place'
import { flowerBed, islandSpots } from '../lib/garden'
import type { AppData } from '../lib/types'

/** The flower garden hill. With a PIN set, flowers carry no habit names. */
export function GardenContent({ data, now }: { data: AppData; now: Date }) {
  const flowers = flowerBed(data.habits, data.checkins, now)
  const spots = islandSpots(flowers.length)
  return (
    <div className="flex h-full items-center">
      <div className="relative w-full" style={{ aspectRatio: `${LAND.width} / ${LAND.height}` }}>
        <Island />
        {flowers.map((f, i) => {
          const label = data.profile?.pinHash ? `a ${f.flower.name}` : `${f.habit.name}: ${f.flower.name}`
          return (
            <span
              key={f.habit.id}
              role="img"
              aria-label={label}
              title={label}
              className="absolute -translate-x-1/2 -translate-y-[88.6%] [&>svg]:h-auto [&>svg]:w-full"
              style={{ ...place(spots[i]), width: `${sizeFor(flowers.length)}%` }}
            >
              <FlowerDrawing kind={f.habit.flower ?? 'smile'} stage={f.flower.stage} color={f.habit.color} ground={false} />
            </span>
          )
        })}
      </div>
    </div>
  )
}

import { useMinuteClock } from '../lib/useToday'
import { WIDGETS, type WidgetKind } from '../lib/widgets'
import { AlarmsContent } from './AlarmsContent'
import { GardenContent } from './GardenContent'
import { StreakContent } from './StreakContent'
import { TodayContent } from './TodayContent'
import { useSavedData } from './useSavedData'
import { WidgetFrame } from './WidgetFrame'

const CONTENT = { garden: GardenContent, streak: StreakContent, today: TodayContent, alarms: AlarmsContent }

/** One desktop widget: a framed piece of Bloom, with nothing else around it. */
export function Widget({ kind }: { kind: WidgetKind }) {
  const data = useSavedData()
  const now = useMinuteClock()
  const Content = CONTENT[kind]
  return (
    <WidgetFrame title={WIDGETS.find((w) => w.kind === kind)!.name} locked={data.settings.widgetLocked}>
      {data.profile ? (
        <Content data={data} now={now} />
      ) : (
        <p className="p-2 text-center text-sm font-bold text-wine">open bloom and make your profile first ♡</p>
      )}
    </WidgetFrame>
  )
}

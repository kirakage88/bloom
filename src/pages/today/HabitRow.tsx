import { useRef, useState } from "react";
import { Chip, type ChipTone } from "../../components/Chip";
import { formatTime } from "../../lib/reminders";
import type { Habit } from "../../lib/types";
import { LogDialog } from "./LogDialog";

/** How long a press must last to count as "hold to finish". */
export const HOLD_MS = 500;

/** Circumference of the hold ring (radius 17). */
const RING = 2 * Math.PI * 17;

/**
 * One habit pill. A goal of 1 (or a one-tap habit) checks off on a tap. A bigger goal opens a
 * "log progress" dialog on a tap and finishes the whole habit when held. Optimistic: the parent
 * updates the store immediately.
 */
export function HabitRow({
  habit,
  count,
  tone,
  onTap,
  onLog,
  onReset,
}: {
  habit: Habit;
  count: number;
  tone: ChipTone;
  onTap: () => void;
  /** Adds an amount toward the goal (capped at the goal). */
  onLog: (amount: number) => void;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [holding, setHolding] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const held = useRef(false);
  const done = count >= habit.dailyGoal;
  // "Just finished": true from the moment the habit goes from not done to done until it changes again.
  // Not true on first render, so opening the page with finished habits never plays the pop.
  const [wasDone, setWasDone] = useState(done);
  const [pop, setPop] = useState(false);
  if (done !== wasDone) {
    setWasDone(done);
    setPop(done);
  }
  const unit = habit.unit ? ` ${habit.unit}` : "";
  const hasDialog = habit.dailyGoal > 1 && !habit.oneTap;

  const startHold = () => {
    held.current = false;
    if (!hasDialog || done) return;
    setHolding(true);
    timer.current = window.setTimeout(() => {
      held.current = true;
      setHolding(false);
      navigator.vibrate?.(30); // a small buzz on phones that support it
      onLog(habit.dailyGoal);
    }, HOLD_MS);
  };
  const cancelHold = () => {
    window.clearTimeout(timer.current);
    setHolding(false);
  };

  const click = () => {
    if (held.current) {
      held.current = false; // the release after a hold must not also open the dialog
      return;
    }
    // A finished habit taps straight back to zero, like any other check-off.
    if (hasDialog && !done) setOpen(true);
    else onTap();
  };

  return (
    <div role="group" aria-label={habit.name}>
      <button
        type="button"
        aria-pressed={done}
        aria-haspopup={hasDialog && !done ? "dialog" : undefined}
        data-holding={holding}
        onClick={click}
        onPointerDown={startHold}
        onPointerUp={cancelHold}
        onPointerLeave={cancelHold}
        onPointerCancel={cancelHold}
        onContextMenu={(e) => hasDialog && e.preventDefault()}
        data-just-done={pop}
        className={`flex min-h-[52px] w-full select-none items-center gap-2.5 rounded-full border-[2.5px] py-1.5 pl-2.5 pr-2 text-left text-ink [-webkit-touch-callout:none] ${
          done ? "border-streak-2 bg-[#FFF0F6]" : "border-[#DCE7FF] bg-white"
        } ${pop ? "row-pop" : ""}`}
      >
        <span
          aria-hidden="true"
          className={`relative flex h-7 w-7 flex-none items-center justify-center rounded-full border-[2.5px] ${
            done ? "border-pink-deep bg-pink-deep" : "border-sky-line bg-white"
          } ${pop ? "check-pop" : ""}`}
        >
          {done && (
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={pop ? "check-draw" : undefined}
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
            </svg>
          )}
          {/* Hold-to-finish ring: fills over HOLD_MS, resets at once when the press ends. */}
          <svg
            viewBox="0 0 40 40"
            className="pointer-events-none absolute -inset-[7px] h-[38px] w-[38px] -rotate-90"
          >
            <circle
              cx="20"
              cy="20"
              r="17"
              fill="none"
              stroke="#C93A72"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={holding ? 0 : RING}
              style={{
                transition: holding ? `stroke-dashoffset ${HOLD_MS}ms linear` : "none",
              }}
            />
          </svg>
        </span>
        <span className="min-w-0 flex-1 text-base font-extrabold">
          {habit.name}
          {habit.dailyGoal > 1 && (
            <span className="block whitespace-nowrap text-sm font-bold text-bluetext">
              {habit.oneTap
                ? `${habit.dailyGoal}${unit}`
                : `${count}/${habit.dailyGoal}${unit}`}
            </span>
          )}
        </span>
        <Chip tone={tone} className="flex-none">
          {habit.reminderTime ? formatTime(habit.reminderTime) : "any"}
        </Chip>
      </button>
      {open && (
        <LogDialog
          habit={habit}
          count={count}
          onLog={onLog}
          onReset={onReset}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

import { useState } from "react";
import { Modal } from "../../components/Modal";
import { tapStep } from "../../lib/streaks";
import type { Habit } from "../../lib/types";

const BTN =
  "min-h-[44px] rounded-full border-[2.5px] border-ink bg-pink px-4 text-sm font-extrabold text-ink";

/** Log progress toward a big goal: a quick step, a custom amount, finish, or start the day over. */
export function LogDialog({
  habit,
  count,
  onLog,
  onReset,
  onClose,
}: {
  habit: Habit;
  count: number;
  onLog: (amount: number) => void;
  onReset: () => void;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const unit = habit.unit ? ` ${habit.unit}` : "";
  const left = habit.dailyGoal - count;
  const step = Math.min(tapStep(habit), left);
  const act = (fn: () => void) => () => {
    fn();
    onClose();
  };

  return (
    <Modal title={`Log ${habit.name}`} onClose={onClose}>
      <h3 className="font-display text-[28px] leading-none text-pink-deep">
        {habit.name}
      </h3>
      <p className="mt-1 text-sm font-bold text-bluetext">
        {count}/{habit.dailyGoal}
        {unit} so far today
      </p>
      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={act(() => onLog(step))}
          className={`${BTN} !min-h-[52px] text-base`}
        >
          +{step}
          {unit}
        </button>
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            e.stopPropagation();
            const n = Number(amount);
            if (n > 0) {
              onLog(n);
              onClose();
            }
          }}
        >
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={habit.dailyGoal}
            aria-label={`Custom amount${unit}`}
            placeholder="custom amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="min-h-[44px] min-w-0 flex-1 rounded-full border-[3px] border-pink bg-white px-4 text-base font-bold text-plum placeholder:text-[#8C6A7C]"
          />
          <button type="submit" className={BTN}>
            add
          </button>
        </form>
        <button
          type="button"
          onClick={act(() => onLog(habit.dailyGoal))}
          className="min-h-[48px] rounded-full border-[3px] border-white bg-pink-deep px-5 text-base font-extrabold text-white shadow-[0_0_0_2.5px_#F4A6C6]"
        >
          finish ({habit.dailyGoal}
          {unit})
        </button>
        <p className="text-center text-xs font-bold text-bluetext">
          tip: hold the habit to finish it right away
        </p>
        <div className="flex justify-between gap-2">
          {count > 0 ? (
            <button
              type="button"
              onClick={act(onReset)}
              className="min-h-[44px] px-2 text-sm font-extrabold text-rasp"
            >
              start over
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-2 text-sm font-extrabold"
          >
            close
          </button>
        </div>
      </div>
    </Modal>
  );
}

"use client";

import { useActionState } from "react";
import { apply, type ApplyState } from "./actions";

const inputClass =
  "min-h-12 w-full rounded-xl border border-line bg-background/60 px-3.5 text-base outline-none transition-colors focus:border-accent focus:bg-surface focus:ring-2 focus:ring-accent/30";

const labelClass = "text-sm font-bold";

export function ApplyForm({
  departments,
  categories,
  thisYear,
}: {
  departments: readonly string[];
  categories: readonly string[];
  thisYear: number;
}) {
  const [state, formAction, pending] = useActionState<ApplyState, FormData>(apply, {});
  const years = Array.from({ length: thisYear - 1980 + 1 }, (_, i) => thisYear - i);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="name" className={labelClass}>
          名前
        </label>
        <input
          id="name"
          name="name"
          required
          maxLength={30}
          autoComplete="name"
          placeholder="例: 山田 花子"
          className={inputClass}
        />
      </div>

      <div className="grid grid-cols-[3fr_2fr] gap-3">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="department" className={labelClass}>
            部署
          </label>
          <select id="department" name="department" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              選んでください
            </option>
            {departments.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="joinYear" className={labelClass}>
            入社年
          </label>
          <select id="joinYear" name="joinYear" required defaultValue={thisYear} className={inputClass}>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}年
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${labelClass} mb-1.5`}>区分</legend>
        <div className="grid grid-cols-3 gap-2">
          {categories.map((c) => (
            <label
              key={c}
              className="flex min-h-12 cursor-pointer items-center justify-center rounded-xl border border-line bg-background/60 px-2 text-sm font-medium transition-colors hover:border-accent has-[:checked]:border-accent-ink has-[:checked]:bg-accent-ink has-[:checked]:font-bold has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40 has-[:focus-visible]:ring-offset-2 sm:text-base dark:has-[:checked]:text-zinc-950"
            >
              <input type="radio" name="category" value={c} required className="sr-only" />
              {c}
            </label>
          ))}
        </div>
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-xl bg-primary/10 px-4 py-2.5 text-sm font-medium text-primary-ink">
          {state.error}
        </p>
      )}

      <button
        disabled={pending}
        className="mt-1 min-h-13 rounded-xl bg-accent-ink font-display text-lg font-bold text-white transition-[opacity,transform] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:scale-[0.98] disabled:opacity-60 dark:text-zinc-950"
      >
        {pending ? "送信中…" : "参加する！"}
      </button>
    </form>
  );
}

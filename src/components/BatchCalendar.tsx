import { format, isSameDay, getDay, getISOWeek } from 'date-fns';
import { getUpcomingDays } from '../lib/batchSchedule';
import type { BatchType } from '../lib/batchSchedule';
import { startOfToday } from 'date-fns';

interface Props {
    batch: BatchType;
    weeks?: number;
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function BatchCalendar({ batch, weeks = 4 }: Props) {
    const allDays = getUpcomingDays(batch, weeks * 7);
    const today = startOfToday();

    // Group days by ISO week so each row aligns Mon–Sun
    const weekMap = new Map<number, typeof allDays>();
    for (const day of allDays) {
        const wk = getISOWeek(day.date);
        if (!weekMap.has(wk)) weekMap.set(wk, []);
        weekMap.get(wk)!.push(day);
    }
    const weekRows = Array.from(weekMap.values());

    return (
        <div className="space-y-3">
            <div className="grid grid-cols-7 gap-1">
                {DAY_LABELS.map((d, i) => (
                    <div key={i} className={`text-xs font-semibold text-center ${i >= 5 ? 'text-gray-400 dark:text-gray-600' : 'text-[var(--text-secondary)]'}`}>{d}</div>
                ))}
            </div>

            {weekRows.map((week, wi) => {
                // Create a 7-slot array: Mon(0)–Sun(6)
                const slots: (typeof allDays[number] | null)[] = [null, null, null, null, null, null, null];
                for (const day of week) {
                    const dow = getDay(day.date); // 0=Sun,1=Mon,...,6=Sat
                    // Map to Mon=0, Tue=1, ..., Sat=5, Sun=6
                    const idx = dow === 0 ? 6 : dow - 1;
                    slots[idx] = day;
                }

                return (
                    <div key={wi} className="grid grid-cols-7 gap-1">
                        {slots.map((slot, si) => {
                            if (!slot) {
                                return <div key={si} className="aspect-square" />;
                            }
                            const { date, weekend, teamDay } = slot;
                            const isToday = isSameDay(date, today);
                            return (
                                <div
                                    key={date.toISOString()}
                                    title={format(date, 'EEE dd MMM')}
                                    className={`
                      aspect-square flex flex-col items-center justify-center rounded-lg text-xs font-medium transition-all
                      ${weekend
                                            ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-600'
                                            : teamDay
                                                ? 'bg-emerald-200 dark:bg-emerald-800/40 text-emerald-900 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                                                : 'bg-gray-100 dark:bg-gray-800/50 text-[var(--text-secondary)] border border-gray-200 dark:border-gray-700/50'}
                      ${isToday ? 'ring-2 ring-[#0a1f44] dark:ring-white ring-offset-1 ring-offset-[var(--card-bg)]' : ''}
                    `}
                                >
                                    <span>{format(date, 'd')}</span>
                                    {teamDay && !weekend && (
                                        <span className="text-[8px] mt-0.5 text-emerald-700 dark:text-emerald-400">●</span>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                );
            })}

            <div className="flex items-center gap-4 pt-2 border-t border-gray-200 dark:border-gray-800">
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-emerald-200 dark:bg-emerald-800/40 border border-emerald-300 dark:border-emerald-700" />
                    <span className="text-xs text-[var(--text-secondary)]">Team Day</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700/50" />
                    <span className="text-xs text-[var(--text-secondary)]">Off Day</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded bg-gray-200 dark:bg-gray-800" />
                    <span className="text-xs text-[var(--text-secondary)]">Weekend</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 ring-2 ring-[#0a1f44] dark:ring-white rounded" />
                    <span className="text-xs text-[var(--text-secondary)]">Today</span>
                </div>
            </div>
        </div>
    );
}

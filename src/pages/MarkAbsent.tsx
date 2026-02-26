import { useState } from 'react';
import { addDays, format, startOfToday, isSameDay, isWeekend } from 'date-fns';
import { toast } from 'sonner';
import { useAppStore } from '../lib/store';
import { canMarkAbsent } from '../lib/bookingRules';
import { isTeamDay } from '../lib/batchSchedule';
import { UserX, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

export default function MarkAbsent() {
    const { currentUser, absences, addAbsence, cancelAbsence, getAbsencesForDate } = useAppStore();

    const today = startOfToday();
    const tomorrow = addDays(today, 1);
    const tomorrowAbsences = getAbsencesForDate(tomorrow).length;
    const totalFloater = 10 + tomorrowAbsences;
    const days = Array.from({ length: 14 }, (_, i) => {
        const d = addDays(today, i);
        const weekend = isWeekend(d);
        const teamDay = !weekend && isTeamDay(currentUser.batch, d);
        const isAbsent = absences.some(a => a.userId === currentUser.id && isSameDay(new Date(a.date), d));
        return { date: d, weekend, teamDay, isAbsent };
    });

    function handleToggle(date: Date, isAbsent: boolean) {
        if (isAbsent) {
            const absence = absences.find(a => a.userId === currentUser.id && isSameDay(new Date(a.date), date));
            if (absence) {
                cancelAbsence(absence.id);
                toast.error(`Absence cancelled for ${format(date, 'EEE, dd MMM')}.`);
            }
            return;
        }
        const check = canMarkAbsent(currentUser.batch, date, absences.filter(a => a.userId === currentUser.id));
        if (!check.allowed) { 
            toast.error(check.reason!);
            return; 
        }
        addAbsence({ userId: currentUser.id, date: format(date, 'yyyy-MM-dd') });
        toast.success(`Marked absent for ${format(date, 'EEE, dd MMM')}. Your seat released to floater pool!`);
    }

    return (
        <div className="p-6 space-y-6 max-w-2xl">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Mark Absent</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">
                    Not coming in on a team day? Mark yourself absent to release your seat to the floater pool.
                </p>
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#1a1a2e]/10 dark:bg-white/10 flex items-center justify-center">
                        <UserX className="w-4 h-4 text-[var(--text-primary)]" />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">Tomorrow&apos;s Floater Pool</p>
                        <p className="text-xs text-[var(--text-secondary)] mt-0.5">10 base + {tomorrowAbsences} from absences tomorrow</p>
                    </div>
                </div>
                <div className="text-2xl font-bold text-[var(--text-primary)]">{totalFloater}</div>
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Upcoming Team Days</h2>
                <div className="space-y-2">
                    {days.map(({ date, weekend, teamDay, isAbsent }) => {
                        if (weekend || !teamDay) return null;
                        const isToday = isSameDay(date, today);
                        return (
                            <div key={date.toISOString()}
                                className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${isAbsent
                                    ? 'bg-red-50 dark:bg-red-900/15 border-red-200 dark:border-red-800'
                                    : 'bg-(--card-bg) border-gray-200 dark:border-gray-700'
                                    }`}>
                                <div className="flex items-center gap-3">
                                    <div className={`w-2 h-2 rounded-full ${isAbsent ? 'bg-red-500' : 'bg-emerald-500'}`} />
                                    <div>
                                        <p className="text-sm font-medium text-[var(--text-primary)]">{format(date, 'EEEE, d MMMM')}</p>
                                        {isToday && <p className="text-xs text-[var(--text-secondary)]">Today</p>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {isAbsent && (
                                        <span className="text-xs text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-900/30 px-2 py-0.5 rounded-full border border-red-200 dark:border-red-800 font-medium">
                                            Absent – seat released
                                        </span>
                                    )}
                                    <button onClick={() => handleToggle(date, isAbsent)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${isAbsent
                                            ? 'bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-[var(--text-primary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                                            : 'bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                                            }`}>
                                        {isAbsent ? 'Cancel Absence' : 'Mark Absent'}
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
                {days.filter(d => d.teamDay && !d.weekend).length === 0 && (
                    <p className="text-[var(--text-secondary)] text-sm text-center py-4">No upcoming team days in the next 2 weeks.</p>
                )}
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">How it works</h3>
                <div className="flex items-start gap-3 text-xs text-[var(--text-secondary)]">
                    <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                    <span>When you mark absent, your designated seat <span className="text-[var(--text-primary)] font-medium">{currentUser.designatedSeatId}</span> is released to the floater pool.</span>
                </div>
            </div>
        </div>
    );
}

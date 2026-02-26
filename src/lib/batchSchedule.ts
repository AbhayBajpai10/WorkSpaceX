import { getISOWeek, getDay, addDays, startOfToday } from 'date-fns';

export type BatchType = 1 | 2;

/**
 * Determines the "cycle week" for a given date.
 * We use a rolling 2-week cycle based on ISO week number parity.
 * Odd ISO week  = Cycle Week 1
 * Even ISO week = Cycle Week 2
 */
export function getCycleWeek(date: Date): 1 | 2 {
    const isoWeek = getISOWeek(date);
    return isoWeek % 2 === 1 ? 1 : 2;
}

/**
 * Returns true if the given batch has a team day on the given date.
 * Batch 1: CycleWeek1 → Mon/Tue/Wed | CycleWeek2 → Thu/Fri
 * Batch 2: CycleWeek1 → Thu/Fri     | CycleWeek2 → Mon/Tue/Wed
 */
export function isTeamDay(batch: BatchType, date: Date): boolean {
    const dow = getDay(date); // 0=Sun,1=Mon,2=Tue,3=Wed,4=Thu,5=Fri,6=Sat
    if (dow === 0 || dow === 6) return false; // weekends never
    const cycleWeek = getCycleWeek(date);

    if (batch === 1) {
        if (cycleWeek === 1) return dow >= 1 && dow <= 3; // Mon-Wed
        return dow === 4 || dow === 5; // Thu-Fri
    } else {
        if (cycleWeek === 1) return dow === 4 || dow === 5; // Thu-Fri
        return dow >= 1 && dow <= 3; // Mon-Wed
    }
}

/**
 * Returns the next 28 days with metadata for a given batch.
 */
export function getUpcomingDays(batch: BatchType, days = 28) {
    const today = startOfToday();
    return Array.from({ length: days }, (_, i) => {
        const date = addDays(today, i);
        const dow = getDay(date);
        const weekend = dow === 0 || dow === 6;
        const teamDay = !weekend && isTeamDay(batch, date);
        return { date, weekend, teamDay };
    });
}

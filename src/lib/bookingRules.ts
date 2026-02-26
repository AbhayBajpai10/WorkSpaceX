import { format, isSameDay, addDays, startOfToday, isWeekend, getHours } from 'date-fns';
import { isTeamDay } from './batchSchedule';
import type { BatchType } from './batchSchedule';
import type { Booking, Absence } from './store';

export interface BookingValidation {
    allowed: boolean;
    reason?: string;
}

export function canBookFloater(
    batch: BatchType,
    targetDate: Date,
    existingBookings: Booking[],
    now: Date = new Date()
): BookingValidation {
    // No weekends
    if (isWeekend(targetDate)) {
        return { allowed: false, reason: 'Cannot book on weekends.' };
    }

    // Must be for tomorrow
    const tomorrow = addDays(startOfToday(), 1);
    if (!isSameDay(targetDate, tomorrow)) {
        return { allowed: false, reason: 'Floater seats can only be booked for tomorrow.' };
    }

    // Only after 3 PM
    if (getHours(now) < 15) {
        const remaining = 15 - getHours(now);
        return {
            allowed: false,
            reason: `Floater booking opens at 3:00 PM. Available in ~${remaining}h.`,
        };
    }

    // Can't double-book
    const alreadyBooked = existingBookings.some(b => isSameDay(new Date(b.date), targetDate));
    if (alreadyBooked) {
        return { allowed: false, reason: 'You already have a seat booked for tomorrow.' };
    }

    return { allowed: true };
}

export function canBookDesignated(
    batch: BatchType,
    targetDate: Date,
    existingBookings: Booking[]
): BookingValidation {
    // No weekends
    if (isWeekend(targetDate)) {
        return { allowed: false, reason: 'Cannot book on weekends.' };
    }

    // Must be a team day
    if (!isTeamDay(batch, targetDate)) {
        return { allowed: false, reason: 'Not a team day for your batch on this date.' };
    }

    // Within 2 weeks
    const maxDate = addDays(startOfToday(), 14);
    if (targetDate > maxDate) {
        return { allowed: false, reason: 'Designated seats can only be booked up to 2 weeks in advance.' };
    }

    // No past dates
    const today = startOfToday();
    if (targetDate < today) {
        return { allowed: false, reason: 'Cannot book for past dates.' };
    }

    // No double booking
    const alreadyBooked = existingBookings.some(b => isSameDay(new Date(b.date), targetDate));
    if (alreadyBooked) {
        return { allowed: false, reason: 'You already have a seat booked for this date.' };
    }

    return { allowed: true };
}

export function canMarkAbsent(
    batch: BatchType,
    targetDate: Date,
    existingAbsences: Absence[]
): BookingValidation {
    if (isWeekend(targetDate)) {
        return { allowed: false, reason: 'Not a working day.' };
    }
    if (!isTeamDay(batch, targetDate)) {
        return { allowed: false, reason: 'Not a team day for your batch.' };
    }
    const today = startOfToday();
    if (targetDate < today) {
        return { allowed: false, reason: 'Cannot mark absence for past dates.' };
    }
    const alreadyAbsent = existingAbsences.some(a => isSameDay(new Date(a.date), targetDate));
    if (alreadyAbsent) {
        return { allowed: false, reason: 'Already marked absent for this date.' };
    }
    return { allowed: true };
}

export function formatDate(date: Date) {
    return format(date, 'EEE, dd MMM yyyy');
}

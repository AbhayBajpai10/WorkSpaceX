import { useState } from 'react';
import { addDays, format, startOfToday, isSameDay, isWeekend } from 'date-fns';
import { toast } from 'sonner';
import { useAppStore } from '../lib/store';
import { canBookDesignated } from '../lib/bookingRules';
import { isTeamDay } from '../lib/batchSchedule';
import { Calendar, CheckCircle2, AlertCircle, Armchair } from 'lucide-react';

export default function BookDesignated() {
    const { currentUser, bookings, addBooking, cancelBooking, isSeatBooked } = useAppStore();
    const [selectedDate, setSelectedDate] = useState<Date | null>(null);

    const today = startOfToday();
    const days = Array.from({ length: 14 }, (_, i) => {
        const d = addDays(today, i);
        const teamDay = !isWeekend(d) && isTeamDay(currentUser.batch, d);
        const existingBooking = bookings.find(b => b.userId === currentUser.id && isSameDay(new Date(b.date), d));
        return { date: d, teamDay, existingBooking };
    });

    const bookingForSelected = selectedDate
        ? bookings.find(b => b.userId === currentUser.id && isSameDay(new Date(b.date), selectedDate))
        : null;

    function handleBook() {
        if (!selectedDate) return;
        const check = canBookDesignated(currentUser.batch, selectedDate, bookings.filter(b => b.userId === currentUser.id));
        if (!check.allowed) { 
            toast.error(check.reason!);
            return; 
        }
        // Check if seat is already reserved by another user
        if (isSeatBooked(currentUser.designatedSeatId, selectedDate)) {
            toast.error(`Seat ${currentUser.designatedSeatId} is already reserved by someone else on this date.`);
            return;
        }
        const success = addBooking({ userId: currentUser.id, date: format(selectedDate, 'yyyy-MM-dd'), seatId: currentUser.designatedSeatId, type: 'designated' });
        if (!success) {
            toast.error(`Seat ${currentUser.designatedSeatId} is already taken. Try again later.`);
            return;
        }
        toast.success(`Seat ${currentUser.designatedSeatId} booked for ${format(selectedDate, 'EEE, dd MMM')}!`);
        setSelectedDate(null);
    }

    function handleCancel(bookingId: string) {
        cancelBooking(bookingId);
        toast.error('Booking cancelled.');
        setSelectedDate(null);
    }

    return (
        <div className="p-6 space-y-6 max-w-4xl">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Book Designated Seat</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">
                    Book your assigned seat <span className="text-[var(--text-primary)] font-semibold">{currentUser.designatedSeatId}</span> up to 2 weeks in advance
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[var(--text-secondary)]" />
                        Select a Team Day
                    </h2>
                    <div className="space-y-2">
                        {days.map(({ date, teamDay, existingBooking }) => {
                            const isSelected = selectedDate && isSameDay(date, selectedDate);
                            const weekend = isWeekend(date);
                            const isToday = isSameDay(date, today);
                            const disabled = weekend || !teamDay;

                            return (
                                <button key={date.toISOString()}
                                    onClick={() => !disabled && setSelectedDate(isSelected ? null : date)}
                                    disabled={disabled}
                                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl border transition-all duration-200 text-sm ${disabled
                                        ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 text-[var(--text-secondary)] cursor-not-allowed opacity-50'
                                        : isSelected
                                            ? 'bg-[#1a1a2e] dark:bg-white border-[#1a1a2e] dark:border-white text-white dark:text-[#1a1a2e]'
                                            : existingBooking
                                                ? 'bg-emerald-50 dark:bg-emerald-900/15 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                                                : 'bg-(--card-bg) border-gray-200 dark:border-gray-700 text-[var(--text-primary)] hover:bg-gray-200 dark:hover:bg-gray-700'
                                        }`}>
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${weekend ? 'bg-gray-300 dark:bg-gray-600' :
                                            existingBooking ? 'bg-emerald-500' :
                                                teamDay ? 'bg-[#1a1a2e] dark:bg-white' : 'bg-gray-300'
                                            }`} />
                                        <span className="font-medium">{format(date, 'EEE, dd MMM')}</span>
                                        {isToday && <span className="text-xs opacity-60">(Today)</span>}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {existingBooking && (
                                            <span className="text-xs bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 font-medium">
                                                Booked
                                            </span>
                                        )}
                                        {!disabled && !existingBooking && <span className="text-xs opacity-60">Team day</span>}
                                        {weekend && <span className="text-xs opacity-40">Weekend</span>}
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="space-y-4">
                    <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                        <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Your Designated Seat</h2>
                        <div className="glow-card hover-lift p-4 border border-gray-200 dark:border-gray-700">
                            <div className="w-12 h-12 rounded-xl bg-[#1a1a2e]/10 dark:bg-white/10 border border-gray-200 dark:border-gray-700 flex items-center justify-center">
                                <Armchair className="w-6 h-6 text-[var(--text-primary)]" />
                            </div>
                            <div>
                                <p className="text-lg font-bold text-[var(--text-primary)]">{currentUser.designatedSeatId}</p>
                                <p className="text-xs text-[var(--text-secondary)]">Spot {currentUser.spot} • Batch {currentUser.batch}</p>
                            </div>
                        </div>

                        {selectedDate && (
                            <div className="glow-card hover-lift mt-4 p-4 border border-gray-200 dark:border-gray-700">
                                <p className="text-xs text-[var(--text-secondary)] mb-2">Selected date</p>
                                <p className="text-base font-semibold text-[var(--text-primary)]">{format(selectedDate, 'EEEE, d MMMM yyyy')}</p>
                                {bookingForSelected ? (
                                    <div className="mt-3 flex items-center justify-between">
                                        <span className="text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
                                            <CheckCircle2 className="w-4 h-4" /> Already booked
                                        </span>
                                        <button onClick={() => handleCancel(bookingForSelected.id)}
                                            className="px-3 py-1.5 text-xs rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors font-medium">
                                            Cancel Booking
                                        </button>
                                    </div>
                                ) : (
                                    <button onClick={handleBook}
                                        className="mt-3 w-full py-2.5 rounded-xl bg-[#1a1a2e] dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-200 text-white dark:text-[#1a1a2e] text-sm font-semibold transition-colors">
                                        Confirm Booking
                                    </button>
                                )}
                            </div>
                        )}
                        {!selectedDate && <p className="text-xs text-[var(--text-secondary)] mt-4 text-center">← Select a team day to book</p>}
                    </div>

                    <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                        <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Rules</h3>
                        <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                            <li>• Only available on <span className="text-[var(--text-primary)] font-medium">your team days</span></li>
                            <li>• Book up to <span className="text-[var(--text-primary)] font-medium">14 days in advance</span></li>
                            <li>• 1 seat per day per employee</li>
                            <li>• No weekends</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}

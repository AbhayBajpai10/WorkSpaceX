import { useState, useEffect } from 'react';
import { addDays, format, startOfToday, getHours } from 'date-fns';
import { toast } from 'sonner';
import { useAppStore } from '../lib/store';
import { canBookFloater } from '../lib/bookingRules';
import { Clock, Armchair, CheckCircle2, AlertCircle } from 'lucide-react';

export default function BookFloater() {
    const { currentUser, bookings, absences, getAvailableFloaterSeats, addBooking, getUserBookingForDate, cancelBooking, getAbsencesForDate } = useAppStore();
    const [now, setNow] = useState(new Date());
    const [selected, setSelected] = useState<string | null>(null);

    useEffect(() => {
        const timer = setInterval(() => setNow(new Date()), 30000);
        return () => clearInterval(timer);
    }, []);

    const tomorrow = addDays(startOfToday(), 1);
    const tomorrowBooking = getUserBookingForDate(tomorrow);
    // recompute every render so that changes to absences also trigger a rerender
    const availableSeats = getAvailableFloaterSeats(tomorrow);
    const absencesOnTomorrow = getAbsencesForDate(tomorrow).length;
    const totalFloater = 10 + absencesOnTomorrow;
    const after3PM = getHours(now) >= 15;
    const hoursUntil3PM = 14 - getHours(now);
    const minutesUntil3PM = 60 - now.getMinutes();

    function handleBook() {
        if (!selected) return;
        // Filter bookings to only current user's bookings for validation
        const myBookings = bookings.filter(b => b.userId === currentUser.id);
        const check = canBookFloater(currentUser.batch, tomorrow, myBookings, now);
        if (!check.allowed) { 
            toast.error(check.reason ?? 'Cannot book.');
            return; 
        }
        const success = addBooking({ userId: currentUser.id, date: format(tomorrow, 'yyyy-MM-dd'), seatId: selected, type: 'floater' });
        if (!success) {
            toast.error(`Seat ${selected} is already reserved by someone else.`);
            return;
        }
        setSelected(null);
        toast.success(`Seat ${selected} booked for ${format(tomorrow, 'EEE, dd MMM')}!`);
    }

    function handleCancel() {
        if (!tomorrowBooking) return;
        cancelBooking(tomorrowBooking.id);
        toast.error('Booking cancelled.');
    }

    return (
        <div className="p-6 space-y-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Book Floater Seat</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">
                    Book a buffer seat for tomorrow — {format(tomorrow, 'EEEE, d MMMM yyyy')}
                </p>
            </div>

            {!after3PM && (
                <div className="glow-card hover-lift border border-amber-200 dark:border-amber-800 p-5 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0">
                        <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                    </div>
                    <div>
                        <p className="font-semibold text-[var(--text-primary)]">Booking opens at 3:00 PM</p>
                        <p className="text-[var(--text-secondary)] text-sm mt-1">
                            Current time: {format(now, 'HH:mm')} — opens in approximately{' '}
                            {hoursUntil3PM > 0 ? `${hoursUntil3PM}h ` : ''}{minutesUntil3PM}m
                        </p>
                        <div className="mt-3 w-full bg-gray-200 dark:bg-gray-800 rounded-full h-2">
                            <div className="bg-amber-500 h-2 rounded-full transition-all" style={{ width: `${Math.min(100, (getHours(now) / 15) * 100)}%` }} />
                        </div>
                    </div>
                </div>
            )}

            {tomorrowBooking && (
                <div className="glow-card hover-lift border border-emerald-200 dark:border-emerald-800 p-5">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                            <div>
                                <p className="font-semibold text-[var(--text-primary)]">You're booked!</p>
                                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                                    Seat <span className="font-bold text-[var(--text-primary)]">{tomorrowBooking.seatId}</span> for {format(tomorrow, 'EEE, dd MMM')}
                                </p>
                            </div>
                        </div>
                        <button onClick={handleCancel}
                            className="px-3 py-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                            Cancel
                        </button>
                    </div>
                    {/* Visual preview of booked seat in pink */}
                    <div className="flex items-center gap-3 text-xs">
                        <span className="text-[var(--text-secondary)]">Seat appearance:</span>
                        <div className="w-8 h-8 rounded-lg bg-pink-400 dark:bg-pink-600 border border-pink-500 dark:border-pink-700 text-white flex items-center justify-center font-bold text-[10px]">
                            {tomorrowBooking.seatId}
                        </div>
                        <span className="text-[var(--text-secondary)]">← Pink on the seat map</span>
                    </div>
                </div>
            )}

            {after3PM && !tomorrowBooking && (
                <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-1">
                        Available Floater Seats — {availableSeats.length} remaining
                    </h2>
                    <p className="text-xs text-[var(--text-secondary)] mb-4">Select a seat to book</p>
                    <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 mb-5">
                        {availableSeats.map(id => {
                            const fNum = parseInt(id.slice(1));
                            const isSelected = selected === id;
                            // color everything as sky-blue; selected seat gets black background
                            const base = `aspect-square rounded-xl border text-sm font-bold transition-all duration-200 `;
                            const seatColor = isSelected
                                ? 'bg-black dark:bg-black border-black dark:border-black text-white dark:text-white scale-105'
                                : 'bg-sky-100 dark:bg-sky-900/25 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-400 hover:bg-sky-200 dark:hover:bg-sky-800 hover:scale-105';
                            return (
                                <button key={id} onClick={() => setSelected(id === selected ? null : id)}
                                    className={base + seatColor}>
                                    {id}
                                </button>
                            );
                        })}
                        {availableSeats.length === 0 && (
                            <div className="col-span-10 text-center py-6 text-[var(--text-secondary)] text-sm">No floater seats available.</div>
                        )}
                    </div>

                    {selected && (
                        <div className="glow-card hover-lift p-3 border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center gap-3">
                                <Armchair className="w-5 h-5 text-[var(--text-secondary)]" />
                                <div>
                                    <p className="text-sm font-medium text-[var(--text-primary)]">Selected: <span className="font-bold">{selected}</span></p>
                                    <p className="text-xs text-[var(--text-secondary)]">{format(tomorrow, 'EEE, dd MMM yyyy')}</p>
                                </div>
                            </div>
                            <button onClick={handleBook}
                                className="px-5 py-2 rounded-xl bg-[#1a1a2e] dark:bg-white hover:bg-gray-700 dark:hover:bg-gray-200 text-white dark:text-[#1a1a2e] text-sm font-semibold transition-colors">
                                Confirm Booking
                            </button>
                        </div>
                    )}
                </div>
            )}

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)] uppercase tracking-wider mb-2">Booking Rules</h3>
                <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                    <li>• Floater seats can only be booked <span className="text-[var(--text-primary)] font-medium">after 3:00 PM</span></li>
                    <li>• You can only book for <span className="text-[var(--text-primary)] font-medium">tomorrow</span></li>
                    <li>• Maximum <span className="text-[var(--text-primary)] font-medium">1 seat per day per employee</span></li>
                    <li>• No bookings on <span className="text-[var(--text-primary)] font-medium">weekends</span></li>
                </ul>
            </div>
        </div>
    );
}

import { format, isSameDay } from 'date-fns';
import { toast } from 'sonner';
import { useAppStore } from '../lib/store';
import { BookOpen, Calendar, Armchair, X } from 'lucide-react';

export default function MyBookings() {
    const { currentUser, bookings, absences, cancelBooking, cancelAbsence } = useAppStore();

    const handleCancelBooking = (bookingId: string, seatId: string) => {
        cancelBooking(bookingId);
        toast.error(`Booking for ${seatId} cancelled.`);
    };
    
    const handleCancelAbsence = (absenceId: string) => {
        cancelAbsence(absenceId);
        toast.error('Absence cancelled.');
    };
    
    const myBookings = bookings
        .filter(b => b.userId === currentUser.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const myAbsences = absences
        .filter(a => a.userId === currentUser.id)
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const today = new Date();

    return (
        <div className="p-6 space-y-6 max-w-3xl">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">My Bookings</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">All your upcoming seat bookings and absences</p>
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Armchair className="w-4 h-4 text-[var(--text-secondary)]" />
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">Seat Bookings ({myBookings.length})</h2>
                </div>
                {myBookings.length === 0 ? (
                    <div className="text-center py-10 text-[var(--text-secondary)] text-sm">
                        <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
                        No bookings yet. Book a seat to get started!
                    </div>
                ) : (
                    <div className="space-y-2">
                        {myBookings.map(booking => {
                            const date = new Date(booking.date);
                            const isPast = date < today && !isSameDay(date, today);
                            return (
                                <div key={booking.id}
                                    className={`flex items-center justify-between px-4 py-3 rounded-xl border transition-all hover-lift ${isPast
                                        ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-50'
                                        : 'bg-(--card-bg) border-gray-200 dark:border-gray-700'
                                        }`}>
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold bg-[#1a1a2e]/10 dark:bg-white/10 text-[var(--text-primary)]">
                                            {booking.seatId}
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-[var(--text-primary)]">{format(date, 'EEEE, d MMMM yyyy')}</p>
                                            <p className="text-xs text-[var(--text-secondary)] capitalize">{booking.type} seat</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {!isPast && (
                                            <button onClick={() => handleCancelBooking(booking.id, booking.seatId)}
                                                className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/15 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                                                title="Cancel booking">
                                                <X className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                        {isPast && <span className="text-xs text-[var(--text-secondary)]">Past</span>}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-5">
                <div className="flex items-center gap-2 mb-4">
                    <Calendar className="w-4 h-4 text-[var(--text-secondary)]" />
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">Marked Absences ({myAbsences.length})</h2>
                </div>
                {myAbsences.length === 0 ? (
                    <div className="text-center py-6 text-[var(--text-secondary)] text-sm">No absences marked.</div>
                ) : (
                    <div className="space-y-2">
                        {myAbsences.map(absence => {
                            const date = new Date(absence.date);
                            const isPast = date < today && !isSameDay(date, today);
                            return (
                                <div key={absence.id}
                                    className={`flex items-center justify-between px-4 py-3 rounded-xl border hover-lift ${isPast
                                        ? 'bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-800 opacity-50'
                                        : 'bg-amber-50 dark:bg-amber-900/15 border-amber-200 dark:border-amber-800'
                                        }`}>
                                    <div>
                                        <p className="text-sm font-medium text-[var(--text-primary)]">{format(date, 'EEEE, d MMMM yyyy')}</p>
                                        <p className="text-xs text-[var(--text-secondary)]">Seat {currentUser.designatedSeatId} released to floater pool</p>
                                    </div>
                                    {!isPast && (
                                        <button onClick={() => handleCancelAbsence(absence.id)}
                                            className="p-1.5 rounded-lg bg-red-50 dark:bg-red-900/15 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors">
                                            <X className="w-3.5 h-3.5" />
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

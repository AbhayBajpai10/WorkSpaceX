import { useAppStore } from '../lib/store';
import { startOfToday } from 'date-fns';

interface Props {
    date?: Date;
    highlightSeat?: string;
}

export default function SeatMap({ date, highlightSeat }: Props) {
    const { getBookingsForDate, getAbsencesForDate, getAbsentDesignatedSeatsForDate, currentUser, bookings, absences } = useAppStore();
    const d = date ?? startOfToday();
    const bookingsOnDate = getBookingsForDate(d);
    const bookedIds = new Set(bookingsOnDate.map(b => b.seatId));
    const absentSeats = new Set(getAbsentDesignatedSeatsForDate(d));
    const absencesOnDate = getAbsencesForDate(d).length;
    const totalFloater = 10 + absencesOnDate;

    function getSeatColor(id: string) {
        // If this designated seat belongs to an absent user, show black (released to floater)
        if (id.startsWith('D') && absentSeats.has(id)) {
            // use a stark black representation so it's clear the seat is vacated
            return 'bg-black dark:bg-black border-black dark:border-black text-white';
        }
        if (id === currentUser.designatedSeatId) {
            if (bookedIds.has(id)) return 'bg-[#0a1f44] dark:bg-white border-[#0a1f44] dark:border-white text-white dark:text-[#0a1f44]';
            return 'bg-[#0a1f44]/15 dark:bg-white/15 border-[#0a1f44]/40 dark:border-white/40 text-[#0a1f44] dark:text-white';
        }
        if (bookedIds.has(id)) return 'bg-pink-400 dark:bg-pink-600 border-pink-500 dark:border-pink-700 text-white dark:text-white';
        if (id.startsWith('D')) return 'bg-emerald-100 dark:bg-emerald-900/25 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400';
        // Floater
        const fNum = parseInt(id.slice(1));
        if (fNum > totalFloater) return 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-600 opacity-40';
        // all active floater seats share the same sky-blue styling
        return 'bg-sky-100 dark:bg-sky-900/25 border-sky-200 dark:border-sky-800 text-sky-700 dark:text-sky-400';
    }

    return (
        <div className="space-y-4">
            {/* Designated Seats D1-D40 — shared by both batches */}
            <div>
                <p className="text-[10px] text-(--text-secondary) uppercase tracking-wider font-semibold mb-2">
                    Designated Seats — D1 to D40
                </p>

                {/* Row 1: D1-D10 */}
                <div className="grid grid-cols-10 gap-1.5 mb-1.5">
                    {Array.from({ length: 10 }, (_, i) => {
                        const id = `D${i + 1}`;
                        const isHighlight = id === highlightSeat && !absentSeats.has(id);
                        return (
                            <div key={id}
                                className={`aspect-square rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all duration-200 cursor-default
                  ${getSeatColor(id)}
                  ${isHighlight ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-[var(--card-bg)] scale-110' : ''}
                `}
                                title={`${id}${absentSeats.has(id) ? ' (Released to floater pool)' : bookedIds.has(id) ? ' (Booked)' : ' (Available)'}`}>
                                {i + 1}
                            </div>
                        );
                    })}
                </div>

                {/* Row 2: D11-D20 */}
                <div className="grid grid-cols-10 gap-1.5 mb-1.5">
                    {Array.from({ length: 10 }, (_, i) => {
                        const id = `D${i + 11}`;
                        const isHighlight = id === highlightSeat && !absentSeats.has(id);
                        return (
                            <div key={id}
                                className={`aspect-square rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all duration-200 cursor-default
                  ${getSeatColor(id)}
                  ${isHighlight ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-[var(--card-bg)] scale-110' : ''}
                `}
                                title={`${id}${absentSeats.has(id) ? ' (Released to floater pool)' : bookedIds.has(id) ? ' (Booked)' : ' (Available)'}`}>
                                {i + 11}
                            </div>
                        );
                    })}
                </div>

                {/* Row 3: D21-D30 */}
                <div className="grid grid-cols-10 gap-1.5 mb-1.5">
                    {Array.from({ length: 10 }, (_, i) => {
                        const id = `D${i + 21}`;
                        const isHighlight = id === highlightSeat && !absentSeats.has(id);
                        return (
                            <div key={id}
                                className={`aspect-square rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all duration-200 cursor-default
                  ${getSeatColor(id)}
                  ${isHighlight ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-[var(--card-bg)] scale-110' : ''}
                `}
                                title={`${id}${absentSeats.has(id) ? ' (Released to floater pool)' : bookedIds.has(id) ? ' (Booked)' : ' (Available)'}`}>
                                {i + 21}
                            </div>
                        );
                    })}
                </div>

                {/* Row 4: D31-D40 */}
                <div className="grid grid-cols-10 gap-1.5">
                    {Array.from({ length: 10 }, (_, i) => {
                        const id = `D${i + 31}`;
                        const isHighlight = id === highlightSeat && !absentSeats.has(id);
                        return (
                            <div key={id}
                                className={`aspect-square rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all duration-200 cursor-default
                  ${getSeatColor(id)}
                  ${isHighlight ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-[var(--card-bg)] scale-110' : ''}
                `}
                                title={`${id}${absentSeats.has(id) ? ' (Released to floater pool)' : bookedIds.has(id) ? ' (Booked)' : ' (Available)'}`}>
                                {i + 31}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Floater seats */}
            <div>
                <p className="text-[10px] text-(--text-secondary) uppercase tracking-wider font-semibold mb-2">
                    Floater Buffer — F1 to F{totalFloater}
                </p>
                <div className="grid grid-cols-10 gap-1.5">
                    {Array.from({ length: Math.max(10, totalFloater) }, (_, i) => {
                        const id = `F${i + 1}`;
                        const isHighlight = id === highlightSeat && !absentSeats.has(id);
                        const fNum = i + 1;
                        const inactive = fNum > totalFloater;
                        const tooltip = inactive
                            ? id
                            : fNum > 10
                                ? `${id} (released from designated seat)`
                                : id;
                        return (
                            <div key={id}
                                className={`aspect-square rounded-lg border text-[10px] font-bold flex items-center justify-center transition-all duration-200 cursor-default
                  ${inactive ? 'bg-gray-200 dark:bg-gray-800 border-gray-300 dark:border-gray-700 text-gray-400 dark:text-gray-600 opacity-40' : getSeatColor(id)}
                  ${isHighlight ? 'ring-2 ring-yellow-500 ring-offset-1 ring-offset-[var(--card-bg)] scale-110' : ''}
                `}
                                title={tooltip}>
                                F{i + 1}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap gap-3 pt-3 border-t border-gray-200 dark:border-gray-800">
                {[
                    { color: 'bg-emerald-100 dark:bg-emerald-900/25 border-emerald-200 dark:border-emerald-800', label: 'Available' },
                    { color: 'bg-sky-100 dark:bg-sky-900/25 border-sky-200 dark:border-sky-800', label: 'Floater' },
                    { color: 'bg-pink-400 dark:bg-pink-600 border-pink-500 dark:border-pink-700', label: 'Booked' },
                    { color: 'bg-black dark:bg-black border-black dark:border-black', label: 'Absent (Released)' },
                    { color: 'bg-[#0a1f44] dark:bg-white border-[#0a1f44] dark:border-white', label: 'Your Seat' },
                ].map(({ color, label }) => (
                    <div key={label} className="flex items-center gap-1.5">
                        <div className={`w-3.5 h-3.5 rounded border ${color} shrink-0`} />
                        <span className="text-[10px] text-(--text-secondary)">{label}</span>
                    </div>
                ))}
            </div>
        </div>
    );
}

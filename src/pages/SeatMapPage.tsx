import { useState } from 'react';
import { addDays, format, startOfToday } from 'date-fns';
import { useAppStore } from '../lib/store';
import { isTeamDay } from '../lib/batchSchedule';
import SeatMap from '../components/SeatMap';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function SeatMapPage() {
    const { currentUser } = useAppStore();
    const [offset, setOffset] = useState(0);

    const today = startOfToday();
    const date = addDays(today, offset);
    const teamDay = isTeamDay(currentUser.batch, date);

    return (
        <div className="p-6 space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">Office Seat Map</h1>
                <p className="text-[var(--text-secondary)] text-sm mt-1">Visual floor plan showing seat availability</p>
            </div>

            <div className="flex items-center gap-3 glow-card hover-lift border border-gray-200 dark:border-gray-800 p-3 w-fit">
                <button onClick={() => setOffset(o => Math.max(0, o - 1))} disabled={offset === 0}
                    className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 transition-colors">
                    <ChevronLeft className="w-4 h-4 text-[var(--text-secondary)]" />
                </button>
                <div className="text-center min-w-40">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{format(date, 'EEEE, d MMMM')}</p>
                    <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                        {offset === 0 ? 'Today' : `+${offset} day${offset > 1 ? 's' : ''}`}
                        {teamDay ? ' • Team Day' : ''}
                    </p>
                </div>
                <button onClick={() => setOffset(o => Math.min(13, o + 1))} disabled={offset === 13}
                    className="p-1.5 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 disabled:opacity-30 transition-colors">
                    <ChevronRight className="w-4 h-4 text-[var(--text-secondary)]" />
                </button>
            </div>

            <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-6">
                <SeatMap date={date} highlightSeat={currentUser.designatedSeatId} />
            </div>
        </div>
    );
}

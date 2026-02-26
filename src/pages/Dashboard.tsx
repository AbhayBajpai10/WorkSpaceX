import { format, startOfToday, addDays } from 'date-fns';
import { useAppStore } from '../lib/store';
import { isTeamDay } from '../lib/batchSchedule';
import { Armchair, Calendar, MapPin, AlertCircle, ArrowRight, CheckCircle2, Clock, TrendingUp, Users, BookOpen } from 'lucide-react';
import BatchCalendar from '../components/BatchCalendar';
import SeatMap from '../components/SeatMap';
import { Link } from 'react-router-dom';

export default function Dashboard() {
    const { currentUser, getUserBookingForDate, getAbsencesForDate, bookings, absences, allUsers } = useAppStore();
    const today = startOfToday();
    const tomorrow = addDays(today, 1);
    const now = new Date();
    const todayBooking = getUserBookingForDate(today);
    const teamDay = isTeamDay(currentUser.batch, today);
    const after3PM = now.getHours() >= 15;
    const tomorrowAbsences = getAbsencesForDate(tomorrow).length;
    const totalFloater = 10 + tomorrowAbsences;

    const myBookings = bookings.filter(b => b.userId === currentUser.id && new Date(b.date) >= today);
    const myAbsences = absences.filter(a => a.userId === currentUser.id && new Date(a.date) >= today);

    return (
        <div className="p-4 md:p-5 space-y-4">
            {/* Header Row */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-base md:text-lg font-bold text-(--navy) dark:text-white">
                        Good {now.getHours() < 12 ? 'morning' : now.getHours() < 17 ? 'afternoon' : 'evening'}, {currentUser.name}
                    </h1>
                    <p className="text-(--text-secondary) text-xs">{format(today, 'EEEE, d MMMM yyyy')}</p>
                </div>
                <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold ${teamDay
                    ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                    : 'bg-gray-100 dark:bg-gray-800 text-(--text-secondary)'
                    }`}>
                    {teamDay ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                    {teamDay ? 'Team Day' : 'Off Day'}
                </div>
            </div>

            {/* Top Row: Today's Seat + Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
                {/* Today's Seat */}
                <div className={`sm:col-span-1 lg:col-span-5 glow-card hover-lift p-4 flex items-center justify-between border ${todayBooking
                    ? 'bg-[#0a1f44]/10 dark:bg-white/5 border-[#0a1f44]/25 dark:border-white/20'
                    : teamDay
                        ? 'bg-emerald-50 dark:bg-emerald-900/15 border-emerald-200 dark:border-emerald-800'
                        : 'bg-(--card-bg) border-gray-200 dark:border-gray-800'
                    }`}>
                    <div>
                        <p className="text-[10px] font-semibold text-(--text-secondary) uppercase tracking-wider mb-1">Today's Seat</p>
                        {todayBooking ? (
                            <>
                                <p className="text-2xl font-bold text-(--navy) dark:text-white leading-tight">{todayBooking.seatId}</p>
                                <p className="text-xs text-(--text-secondary) capitalize mt-0.5">{todayBooking.type}</p>
                            </>
                        ) : teamDay ? (
                            <>
                                <p className="text-2xl font-bold text-(--navy) dark:text-white leading-tight">{currentUser.designatedSeatId}</p>
                                <p className="text-xs text-emerald-600 dark:text-emerald-400 mt-0.5">Auto-assigned</p>
                            </>
                        ) : (
                            <>
                                <p className="text-sm font-semibold text-(--text-primary)">No seat</p>
                                <p className="text-xs text-(--text-secondary) mt-0.5">Off day</p>
                            </>
                        )}
                    </div>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${todayBooking
                        ? 'bg-[#0a1f44]/15 dark:bg-white/10' : teamDay
                            ? 'bg-emerald-100 dark:bg-emerald-900/30' : 'bg-gray-100 dark:bg-gray-800'}`}>
                        <Armchair className={`w-5 h-5 ${todayBooking
                            ? 'text-[#0a1f44] dark:text-white' : teamDay
                                ? 'text-emerald-600 dark:text-emerald-400' : 'text-(--text-secondary)'}`} />
                    </div>
                </div>

                {/* Stat mini cards */}
                <div className="sm:col-span-1 lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                        { label: 'Total Seats', value: '50', icon: Armchair },
                        { label: 'Members', value: String(allUsers.length), icon: Users },
                        { label: 'Floaters', value: String(totalFloater), icon: TrendingUp },
                        { label: 'My Bookings', value: String(myBookings.length), icon: BookOpen },
                    ].map(({ label, value, icon: Icon }) => (
                        <div key={label} className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-3">
                            <Icon className="w-4 h-4 text-(--text-secondary) mb-2" />
                            <p className="text-xl font-bold text-(--navy) dark:text-white leading-tight">{value}</p>
                            <p className="text-[10px] text-(--text-secondary) mt-0.5">{label}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* Quick Actions Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Link to="/book-floater"
                    className={`group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition-all hover-lift border ${after3PM
                        ? 'bg-(--card-bg) border-gray-200 dark:border-gray-800 text-(--text-primary) hover:bg-gray-200 dark:hover:bg-gray-700'
                        : 'bg-(--card-bg) border-gray-200 dark:border-gray-800 text-(--text-secondary) opacity-50 cursor-not-allowed'
                        }`}>
                    <span className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {after3PM ? 'Book Floater' : 'Floater (opens 3 PM)'}
                    </span>
                    {after3PM && <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />}
                </Link>
                <Link to="/book-designated"
                    className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium bg-(--card-bg) border border-gray-200 dark:border-gray-800 text-(--text-primary) hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover-lift">
                    <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        Book Designated
                    </span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
                <Link to="/mark-absent"
                    className="group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium bg-(--card-bg) border border-gray-200 dark:border-gray-800 text-(--text-primary) hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover-lift">
                    <span className="flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5" />
                        Mark Absent
                    </span>
                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
            </div>

            {/* Main Content: Calendar + Upcoming + Seat Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-3">
                {/* Schedule Calendar */}
                <div className="md:col-span-1 lg:col-span-4 glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                    <h2 className="text-xs font-semibold text-(--text-primary) mb-3 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-(--text-secondary)" />
                        Schedule (Batch {currentUser.batch})
                    </h2>
                    <BatchCalendar batch={currentUser.batch} weeks={4} />
                </div>

                {/* Upcoming Bookings & Absences */}
                <div className="md:col-span-1 lg:col-span-3 space-y-3">
                    <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                        <h2 className="text-xs font-semibold text-(--text-primary) mb-3 flex items-center gap-1.5">
                            <BookOpen className="w-3.5 h-3.5 text-(--text-secondary)" />
                            Upcoming Bookings
                        </h2>
                        {myBookings.length === 0 ? (
                            <p className="text-xs text-(--text-secondary) italic">No upcoming bookings</p>
                        ) : (
                            <div className="space-y-1.5">
                                {myBookings.slice(0, 5).map(b => (
                                    <div key={b.id} className="flex items-center justify-between text-xs py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-gray-800/60">
                                        <span className="text-(--text-secondary)">{format(new Date(b.date), 'dd MMM')}</span>
                                        <span className="font-semibold text-(--text-primary)">{b.seatId}</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                    <div className="glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4">
                        <h2 className="text-xs font-semibold text-(--text-primary) mb-3 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 text-(--text-secondary)" />
                            Absences
                        </h2>
                        {myAbsences.length === 0 ? (
                            <p className="text-xs text-(--text-secondary) italic">No marked absences</p>
                        ) : (
                            <div className="space-y-1.5">
                                {myAbsences.slice(0, 4).map(a => (
                                    <div key={a.id} className="text-xs py-1.5 px-2 rounded-lg bg-gray-50 dark:bg-gray-800/60 text-(--text-secondary)">
                                        {format(new Date(a.date), 'dd MMM yyyy')}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Seat Map */}
                <div className="md:col-span-2 lg:col-span-5 glow-card hover-lift border border-gray-200 dark:border-gray-800 p-4 overflow-x-auto">
                    <h2 className="text-xs font-semibold text-(--text-primary) mb-3 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-(--text-secondary)" />
                        Floor Map — Tomorrow
                    </h2>
                    <SeatMap date={tomorrow} highlightSeat={todayBooking?.seatId ?? currentUser.designatedSeatId} />
                </div>
            </div>
        </div>
    );
}

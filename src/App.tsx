import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';
import { Toaster } from 'sonner';
import { LayoutDashboard, Calendar, MapPin, UserX, BookOpen, Menu, X } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import BookFloater from './pages/BookFloater';
import BookDesignated from './pages/BookDesignated';
import MarkAbsent from './pages/MarkAbsent';
import MyBookings from './pages/MyBookings';
import SeatMapPage from './pages/SeatMapPage';
import UserSelector from './components/UserSelector';
import ThemeToggle from './components/ThemeToggle';
import { useAppStore } from './lib/store';

const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/book-floater', label: 'Floater', icon: MapPin },
    { to: '/book-designated', label: 'Designated', icon: Calendar },
    { to: '/mark-absent', label: 'Absent', icon: UserX },
    { to: '/my-bookings', label: 'Bookings', icon: BookOpen },
];

export default function App() {
    const { theme } = useAppStore();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    return (
        <BrowserRouter>
            <Toaster 
                position="top-center" 
                theme={theme}
                richColors
                duration={3500}
                closeButton
                expand
            />
            <div className="min-h-screen bg-(--app-bg) text-(--text-primary) flex flex-col transition-colors duration-300">
                {/* Top Header */}
                <header className="bg-(--sidebar-bg) border-b border-gray-200 dark:border-gray-800 transition-colors duration-300 sticky top-0 z-50">
                    <div className="flex items-center justify-between px-4 md:px-6 py-3">
                        {/* Logo */}
                        <NavLink to="/" className="flex items-center gap-2.5 shrink-0">
                            <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-(--navy) dark:bg-white flex items-center justify-center">
                                <span className="text-white dark:text-[#0a1f44] text-xs md:text-sm font-bold">WSN</span>
                            </div>
                            <div className="hidden sm:block">
                                <p className="font-bold text-(--navy) dark:text-white text-sm leading-tight">WorkSpaceX</p>
                                <p className="text-(--text-secondary) text-xs">Office Seat Booking</p>
                            </div>
                        </NavLink>

                        {/* Desktop Nav Links — hidden on mobile */}
                        <nav className="hidden md:flex items-center gap-1">
                            {navItems.map(({ to, label, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={to === '/'}
                                    className={({ isActive }) =>
                                        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                            ? 'bg-(--navy) text-white dark:bg-white dark:text-[#0a1f44]'
                                            : 'text-(--text-secondary) hover:bg-gray-200 dark:hover:bg-gray-700 hover:text-(--text-primary)'
                                        }`
                                    }
                                >
                                    <Icon className="w-4 h-4 shrink-0" />
                                    <span>{label}</span>
                                </NavLink>
                            ))}
                        </nav>

                        {/* Right side: User + Theme + Mobile menu button */}
                        <div className="flex items-center gap-2 md:gap-3 shrink-0">
                            <div className="hidden sm:block">
                                <UserSelector />
                            </div>
                            <ThemeToggle />
                            {/* Mobile hamburger */}
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="md:hidden p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                            >
                                {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                            </button>
                        </div>
                    </div>

                    {/* Mobile dropdown menu */}
                    {menuOpen && (
                        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 px-4 py-3 space-y-2 bg-(--sidebar-bg)">
                            <div className="sm:hidden pb-3 border-b border-gray-200 dark:border-gray-800">
                                <UserSelector />
                            </div>
                            {navItems.map(({ to, label, icon: Icon }) => (
                                <NavLink
                                    key={to}
                                    to={to}
                                    end={to === '/'}
                                    onClick={() => setMenuOpen(false)}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${isActive
                                            ? 'bg-(--navy) text-white dark:bg-white dark:text-[#0a1f44]'
                                            : 'text-(--text-secondary) hover:bg-gray-200 dark:hover:bg-gray-700'
                                        }`
                                    }
                                >
                                    <Icon className="w-4 h-4" />
                                    {label}
                                </NavLink>
                            ))}
                        </div>
                    )}
                </header>

                {/* Main */}
                <main className="flex-1 overflow-auto transition-colors duration-300 pb-16 md:pb-0">
                    <Routes>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/book-floater" element={<BookFloater />} />
                        <Route path="/book-designated" element={<BookDesignated />} />
                        <Route path="/mark-absent" element={<MarkAbsent />} />
                        <Route path="/my-bookings" element={<MyBookings />} />
                        <Route path="/seat-map" element={<SeatMapPage />} />
                    </Routes>
                </main>

                {/* Mobile bottom nav */}
                <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-(--sidebar-bg) border-t border-gray-200 dark:border-gray-800 z-50">
                    <div className="flex items-center justify-around py-2">
                        {navItems.map(({ to, label, icon: Icon }) => (
                            <NavLink
                                key={to}
                                to={to}
                                end={to === '/'}
                                className={({ isActive }) =>
                                    `flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium transition-all ${isActive
                                        ? 'text-(--navy) dark:text-white'
                                        : 'text-(--text-secondary)'
                                    }`
                                }
                            >
                                <Icon className="w-5 h-5" />
                                <span>{label}</span>
                            </NavLink>
                        ))}
                    </div>
                </nav>
            </div>
        </BrowserRouter>
    );
}

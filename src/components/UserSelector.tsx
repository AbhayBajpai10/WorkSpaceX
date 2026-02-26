import { useState } from 'react';
import { useAppStore } from '../lib/store';
import type { User } from '../lib/store';
import { Armchair, ChevronDown } from 'lucide-react';

export default function UserSelector() {
    const { currentUser, allUsers, setCurrentUser } = useAppStore();
    const [open, setOpen] = useState(false);
    const [batchFilter, setBatchFilter] = useState<1 | 2>(currentUser.batch);

    const filteredUsers = allUsers.filter(u => u.batch === batchFilter);

    // Group by spot
    const spotGroups = new Map<number, User[]>();
    for (const u of filteredUsers) {
        if (!spotGroups.has(u.spot)) spotGroups.set(u.spot, []);
        spotGroups.get(u.spot)!.push(u);
    }

    return (
        <div className="relative">
            {/* Trigger button */}
            <button
                onClick={() => setOpen(!open)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-(--card-bg) text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-800"
            >
                <div className="w-6 h-6 rounded-full bg-(--navy) dark:bg-white flex items-center justify-center text-[10px] font-bold text-white dark:text-[#0a1f44]">
                    {currentUser.name.charAt(0)}
                </div>
                <div className="text-left hidden sm:block">
                    <p className="text-xs font-semibold text-(--text-primary) leading-tight">{currentUser.name}</p>
                    <p className="text-[10px] text-(--text-secondary)">Batch {currentUser.batch} · Seat {currentUser.designatedSeatId}</p>
                </div>
                <ChevronDown className={`w-3.5 h-3.5 text-(--text-secondary) transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {open && (
                <>
                    {/* Backdrop */}
                    <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />

                    <div className="absolute right-0 top-full mt-2 z-50 w-72 md:w-80 bg-(--card-bg) border border-gray-200 dark:border-gray-700 rounded-xl shadow-xl overflow-hidden">
                        {/* Batch tabs */}
                        <div className="flex border-b border-gray-200 dark:border-gray-700">
                            <button
                                onClick={() => setBatchFilter(1)}
                                className={`flex-1 px-4 py-2.5 text-xs font-semibold transition-colors ${batchFilter === 1
                                    ? 'bg-(--navy) text-white dark:bg-white dark:text-[#0a1f44]'
                                    : 'text-(--text-secondary) hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                            >
                                Batch 1 ({allUsers.filter(u => u.batch === 1).length})
                            </button>
                            <button
                                onClick={() => setBatchFilter(2)}
                                className={`flex-1 px-4 py-2.5 text-xs font-semibold transition-colors ${batchFilter === 2
                                    ? 'bg-(--navy) text-white dark:bg-white dark:text-[#0a1f44]'
                                    : 'text-(--text-secondary) hover:bg-gray-100 dark:hover:bg-gray-800'
                                    }`}
                            >
                                Batch 2 ({allUsers.filter(u => u.batch === 2).length})
                            </button>
                        </div>

                        {/* User list grouped by spot */}
                        <div className="max-h-64 overflow-y-auto p-2 space-y-2">
                            {Array.from(spotGroups.entries()).map(([spot, users]) => (
                                <div key={spot}>
                                    <p className="text-[10px] font-semibold text-(--text-secondary) uppercase tracking-wider px-2 py-1">
                                        Spot {spot} — Seats D{(spot - 1) * 8 + 1}–D{spot * 8}
                                    </p>
                                    <div className="space-y-0.5">
                                        {users.map(user => (
                                            <button
                                                key={user.id}
                                                onClick={() => { setCurrentUser(user); setOpen(false); }}
                                                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left text-xs transition-colors ${currentUser.id === user.id
                                                    ? 'bg-(--navy) text-white dark:bg-white dark:text-[#0a1f44]'
                                                    : 'text-(--text-primary) hover:bg-gray-100 dark:hover:bg-gray-800'
                                                    }`}
                                            >
                                                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${currentUser.id === user.id
                                                    ? 'bg-white/20 dark:bg-[#0a1f44]/20 text-white dark:text-[#0a1f44]'
                                                    : 'bg-gray-200 dark:bg-gray-700 text-(--text-secondary)'
                                                    }`}>
                                                    {user.name.charAt(0)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="font-medium truncate">{user.name}</p>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                    <Armchair className="w-3 h-3 opacity-50" />
                                                    <span className="font-mono text-[10px] opacity-70">{user.designatedSeatId}</span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

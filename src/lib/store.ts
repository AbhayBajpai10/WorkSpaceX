import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { isSameDay, format } from 'date-fns';
import type { BatchType } from './batchSchedule';

export interface User {
    id: string;
    name: string;
    batch: BatchType;
    spot: number; // 1-10
    designatedSeatId: string; // e.g. "D3"
}

export interface Booking {
    id: string;
    userId: string;
    date: string; // ISO date string yyyy-MM-dd
    seatId: string;
    type: 'designated' | 'floater';
}

export interface Absence {
    id: string;
    userId: string;
    date: string; // ISO date string
}

export interface AppState {
    currentUser: User;
    allUsers: User[];
    bookings: Booking[];
    absences: Absence[];

    // Actions
    setCurrentUser: (user: User) => void;
    addBooking: (booking: Omit<Booking, 'id'>) => boolean; // returns false if seat already taken
    cancelBooking: (id: string) => void;
    addAbsence: (absence: Omit<Absence, 'id'>) => void;
    cancelAbsence: (id: string) => void;
    getUserBookingForDate: (date: Date) => Booking | undefined;
    getBookingsForDate: (date: Date) => Booking[];
    getAbsenceForDate: (date: Date) => Absence | undefined;
    getAbsencesForDate: (date: Date) => Absence[];
    getAbsentDesignatedSeatsForDate: (date: Date) => string[];
    isSeatBooked: (seatId: string, date: Date) => boolean;
    getAvailableFloaterSeats: (date: Date) => string[];
    getAvailableDesignatedSeats: (date: Date, batch: BatchType) => string[];
    theme: 'dark' | 'light';
    toggleTheme: () => void;
}

// 80 employees: 2 batches × 5 spots × 8 members
// Both batches share the same 40 designated seats (D1-D40)
// They never conflict because Batch 1 and Batch 2 have different team days
const FIRST_NAMES = [
    'Aarav', 'Vivaan', 'Aditya', 'Vihaan', 'Arjun', 'Sai', 'Reyansh', 'Ayaan',
    'Krishna', 'Ishaan', 'Shaurya', 'Atharv', 'Advait', 'Dhruv', 'Kabir', 'Ritvik',
    'Ananya', 'Diya', 'Myra', 'Sara', 'Aadhya', 'Isha', 'Kiara', 'Riya',
    'Priya', 'Neha', 'Tanvi', 'Meera', 'Sneha', 'Pooja', 'Kavya', 'Nisha',
    'Rahul', 'Amit', 'Rohan', 'Vikram', 'Karan', 'Nikhil', 'Mohit', 'Deepak',
    'Sonia', 'Ankita', 'Shruti', 'Pallavi', 'Divya', 'Kriti', 'Swati', 'Rashmi',
    'Harsh', 'Dev', 'Raj', 'Aman', 'Yash', 'Kunal', 'Varun', 'Akash',
    'Komal', 'Simran', 'Aishwarya', 'Sonal', 'Mansi', 'Juhi', 'Renu', 'Parul',
    'Suresh', 'Ramesh', 'Ganesh', 'Mahesh', 'Dinesh', 'Rajesh', 'Naresh', 'Hitesh',
    'Maya', 'Lata', 'Geeta', 'Seema', 'Rita', 'Usha', 'Asha', 'Kiran',
];

function generateUsers(): User[] {
    const users: User[] = [];
    let nameIdx = 0;
    for (let batch = 1; batch <= 2; batch++) {
        for (let spot = 1; spot <= 5; spot++) {
            for (let m = 0; m < 8; m++) {
                // Each member gets a unique seat D1-D40 within each batch
                const seatNum = (spot - 1) * 8 + m + 1;
                users.push({
                    id: `B${batch}-S${spot}-${m + 1}`,
                    name: FIRST_NAMES[nameIdx % FIRST_NAMES.length],
                    batch: batch as BatchType,
                    spot,
                    designatedSeatId: `D${seatNum}`,
                });
                nameIdx++;
            }
        }
    }
    return users;
}

const ALL_USERS = generateUsers();

const DEFAULT_USER: User = {
    id: 'B1-S1-1',
    name: 'Aarav',
    batch: 1,
    spot: 1,
    designatedSeatId: 'D1',
};

function uid() {
    return Math.random().toString(36).slice(2);
}

function dateKey(date: Date) {
    return format(date, 'yyyy-MM-dd');
}

export const useAppStore = create<AppState>()(
    persist(
        (set, get) => ({
            currentUser: DEFAULT_USER,
            allUsers: ALL_USERS,
            bookings: [],
            absences: [],
            theme: 'dark' as 'dark' | 'light',

            setCurrentUser: (user) => set({ currentUser: user }),

            toggleTheme: () =>
                set((s) => ({
                    theme: s.theme === 'dark' ? 'light' : 'dark',
                })),

            addBooking: (booking) => {
                const { bookings } = get();
                // Check if this seat is already booked by anyone on this date
                const alreadyTaken = bookings.some(
                    (b) => b.seatId === booking.seatId && b.date === booking.date
                );
                if (alreadyTaken) return false;
                // Check if this user already has a booking on this date
                const userAlreadyBooked = bookings.some(
                    (b) => b.userId === booking.userId && b.date === booking.date
                );
                if (userAlreadyBooked) return false;
                set((s) => ({
                    bookings: [...s.bookings, { ...booking, id: uid() }],
                }));
                return true;
            },

            cancelBooking: (id) =>
                set((s) => ({ bookings: s.bookings.filter((b) => b.id !== id) })),

            addAbsence: (absence) =>
                set((s) => ({
                    absences: [...s.absences, { ...absence, id: uid() }],
                })),

            cancelAbsence: (id) =>
                set((s) => ({
                    absences: s.absences.filter((a) => a.id !== id),
                })),

            getUserBookingForDate: (date) => {
                const { currentUser, bookings } = get();
                return bookings.find(
                    (b) => b.userId === currentUser.id && isSameDay(new Date(b.date), date)
                );
            },

            getBookingsForDate: (date) => {
                const { bookings } = get();
                return bookings.filter((b) => isSameDay(new Date(b.date), date));
            },

            isSeatBooked: (seatId, date) => {
                const { bookings } = get();
                return bookings.some(
                    (b) => b.seatId === seatId && isSameDay(new Date(b.date), date)
                );
            },

            getAbsenceForDate: (date) => {
                const { currentUser, absences } = get();
                return absences.find(
                    (a) => a.userId === currentUser.id && isSameDay(new Date(a.date), date)
                );
            },

            getAbsencesForDate: (date) => {
                const { absences } = get();
                return absences.filter((a) => isSameDay(new Date(a.date), date));
            },

            getAbsentDesignatedSeatsForDate: (date) => {
                const { absences, allUsers } = get();
                const absentUserIds = absences
                    .filter((a) => isSameDay(new Date(a.date), date))
                    .map((a) => a.userId);
                return allUsers
                    .filter((u) => absentUserIds.includes(u.id))
                    .map((u) => u.designatedSeatId);
            },

            getAvailableFloaterSeats: (date) => {
                const { bookings, absences } = get();
                const absencesOnDate = absences.filter((a) => isSameDay(new Date(a.date), date)).length;
                const bookedOnDate = bookings
                    .filter((b) => isSameDay(new Date(b.date), date))
                    .map((b) => b.seatId);
                const totalFloater = 10 + absencesOnDate;
                const available: string[] = [];
                for (let f = 1; f <= totalFloater; f++) {
                    const id = `F${f}`;
                    if (!bookedOnDate.includes(id)) available.push(id);
                }
                return available;
            },

            getAvailableDesignatedSeats: (date, _batch) => {
                const { bookings } = get();
                const bookedOnDate = bookings
                    .filter((b) => isSameDay(new Date(b.date), date))
                    .map((b) => b.seatId);
                // Both batches share the same 40 designated seats D1-D40
                const available: string[] = [];
                for (let i = 1; i <= 40; i++) {
                    const id = `D${i}`;
                    if (!bookedOnDate.includes(id)) available.push(id);
                }
                return available;
            },
        }),
        {
            name: 'seat-booking-store',
            version: 3, // bump this when data model changes
            migrate: (_persistedState: unknown, version: number) => {
                // If old version, reset to defaults
                if (version < 3) {
                    return {
                        currentUser: DEFAULT_USER,
                        allUsers: ALL_USERS,
                        bookings: [],
                        absences: [],
                        theme: 'dark',
                    };
                }
                return _persistedState as AppState;
            },
        }
    )
);

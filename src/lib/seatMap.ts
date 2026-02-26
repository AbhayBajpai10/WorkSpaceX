export interface Seat {
    id: string;
    type: 'designated' | 'floater';
    spot: number; // 1-10
    batch: 1 | 2;
    row: number;
    col: number;
    label: string;
}

/**
 * 50 designated seats organized as 10 spots × 5 seats per spot.
 * Spots 1-5 → Batch 1 | Spots 6-10 → Batch 2
 * Floater seats F1-F10 occupy an 11th "bank"
 */
export function buildSeatMap(): Seat[] {
    const seats: Seat[] = [];

    for (let spot = 1; spot <= 10; spot++) {
        const batch: 1 | 2 = spot <= 5 ? 1 : 2;
        for (let i = 0; i < 4; i++) {
            const seatNum = (spot - 1) * 4 + i + 1;
            seats.push({
                id: `D${seatNum}`,
                type: 'designated',
                spot,
                batch,
                row: Math.floor((seatNum - 1) / 10),
                col: (seatNum - 1) % 10,
                label: `S${seatNum}`,
            });
        }
    }

    // 10 floater seats
    for (let f = 1; f <= 10; f++) {
        seats.push({
            id: `F${f}`,
            type: 'floater',
            spot: 11,
            batch: 1, // irrelevant for floaters
            row: 5,
            col: f - 1,
            label: `F${f}`,
        });
    }

    return seats;
}

export const ALL_SEATS = buildSeatMap();
export const DESIGNATED_SEATS = ALL_SEATS.filter(s => s.type === 'designated');
export const FLOATER_SEATS = ALL_SEATS.filter(s => s.type === 'floater');

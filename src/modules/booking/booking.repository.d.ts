import { type PoolClient } from 'pg';
export declare const bookingRepository: {
    findEventById: (client: PoolClient, id: number) => Promise<import("pg").QueryResult<any>>;
    create: (client: PoolClient, event_id: number, attendee_id: number, ticket_booked: number, total_price: number) => Promise<import("pg").QueryResult<any>>;
    findMyBookings: (attendee_id: number) => Promise<import("pg").QueryResult<any>>;
    findById: (client: PoolClient, id: number) => Promise<import("pg").QueryResult<any>>;
    cancel: (client: PoolClient, id: number) => Promise<import("pg").QueryResult<any>>;
    restoreSeats: (client: PoolClient, event_id: number, ticket_booked: number) => Promise<import("pg").QueryResult<any>>;
    decreasesSeats: (client: PoolClient, event_id: number, ticket_booked: number) => Promise<import("pg").QueryResult<any>>;
};
//# sourceMappingURL=booking.repository.d.ts.map
export declare const createBookingIntoDB: (event_id: number, attendee_id: number, ticket_booked: number) => Promise<any>;
export declare const getBookingsFromDB: (attendee_id: number) => Promise<any[]>;
export declare const cancelBookingFromDB: (booking_id: number, attendee_id: number) => Promise<any>;
//# sourceMappingURL=booking.service.d.ts.map
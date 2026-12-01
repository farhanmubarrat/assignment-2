export declare const eventRepository: {
    findAll: () => Promise<import("pg").QueryResult<any>>;
    findById: (id: number) => Promise<import("pg").QueryResult<any>>;
    hasConfirmedBookings: (id: number) => Promise<import("pg").QueryResult<any>>;
    delete: (id: number) => Promise<import("pg").QueryResult<any>>;
    update: (id: number, eventData: {
        title?: string;
        description?: string;
        category?: string;
        date?: string;
        location?: string;
        total_seats?: number;
        price?: number;
    }) => Promise<import("pg").QueryResult<any>>;
    create: (eventData: {
        title: string;
        description: string;
        category: string;
        date: string;
        location: string;
        total_seats: number;
        price: number;
        organizer_id: number;
    }) => Promise<import("pg").QueryResult<any>>;
};
//# sourceMappingURL=event.repository.d.ts.map
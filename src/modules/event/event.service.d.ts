export declare const createEventIntoDB: (eventData: {
    title: string;
    description: string;
    category: string;
    date: string;
    location: string;
    total_seats: number;
    price: number;
    organizer_id: number;
}) => Promise<any>;
export declare const getAllEventsFromDB: () => Promise<any[]>;
export declare const getSingleEventFromDB: (id: number) => Promise<any>;
export declare const updateEventIntoDB: (id: number, eventData: {
    title?: string;
    description?: string;
    category?: string;
    date?: string;
    location?: string;
    total_seats?: number;
    price?: number;
}) => Promise<any>;
export declare const deleteEventFromDB: (id: number, organizer_id: number) => Promise<null>;
export declare const eventService: {
    createEventIntoDB: typeof createEventIntoDB;
    getAllEventsFromDB: typeof getAllEventsFromDB;
    getSingleEventFromDB: typeof getSingleEventFromDB;
    updateEventIntoDB: typeof updateEventIntoDB;
    deleteEventFromDB: typeof deleteEventFromDB;
};
//# sourceMappingURL=event.service.d.ts.map
import { eventService } from "./event.service";
export const cerateEvent = async (req, res, next) => {
    try {
        const eventData = {
            ...req.body,
            organizer_id: req.user?.id,
        };
        const user = await eventService.createEventIntoDB(eventData);
        res.status(201).json({
            success: true,
            message: "event created successfully",
            data: user,
        });
    }
    catch (error) {
        next(error);
    }
};
export const getAllEvents = async (req, res, next) => {
    try {
        res.status(201).json({
            success: true,
            message: "event retrived successfully",
            data: await eventService.getAllEventsFromDB(),
        });
    }
    catch (error) {
        next(error);
    }
};
export const getSingleEvent = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const event = await eventService.getSingleEventFromDB(id);
        if (!event) {
            return res.status(404).json({
                success: true,
                message: "event not founf",
                data: event,
            });
        }
        return res.status(200).json({
            success: true,
            message: "event retrived successfully",
            data: event,
        });
    }
    catch (error) {
        next(error);
    }
};
export const getUpdateEvent = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const event = await eventService.updateEventIntoDB(id, req.body);
        if (!event) {
            return res.status(404).json({
                success: true,
                message: "event not found",
                data: event,
            });
        }
        return res.status(201).json({
            success: true,
            message: "event updated successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
export const deleteEvent = async (req, res, next) => {
    try {
        const id = Number(req.params.id);
        const organizer_id = Number(req.user?.id);
        await eventService.deleteEventFromDB(id, organizer_id);
        res.status(201).json({
            success: true,
            message: "event deleted successfully",
        });
    }
    catch (error) {
        next(error);
    }
};
export default cerateEvent;
//# sourceMappingURL=event.controller.js.map
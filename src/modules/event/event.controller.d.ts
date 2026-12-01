import type { NextFunction, Request, Response } from "express";
export declare const cerateEvent: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getAllEvents: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export declare const getSingleEvent: (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const getUpdateEvent: (req: Request, res: Response, next: NextFunction) => Promise<Response<any, Record<string, any>> | undefined>;
export declare const deleteEvent: (req: Request, res: Response, next: NextFunction) => Promise<void>;
export default cerateEvent;
//# sourceMappingURL=event.controller.d.ts.map
import type {NextFunction, Request, Response } from "express";
import AppError from '../errors/AppError';

const errorMiddleware = (
    err:Error,
    req:Request,
    res:Response,
    next:NextFunction
)=>{
    let statusCode = 500
    let message = "internal server error"

    if(err instanceof AppError){
        statusCode=err.statusCode
        message = err.message
    }

    res.status(statusCode).json({
        success:false,
        message,
    })
}

export default errorMiddleware
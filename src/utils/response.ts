import { Response } from 'express';

export interface IApiResponse<T = any> {
    success: boolean;
    message: string;
    data?: T;
    error?: any;
    timestamp: string;
}

export class ResponseHelper{
    static success<T>(res: Response, message: string, data?: T, statusCode = 200): Response<IApiResponse<T>> {
        return res.status(statusCode).json({
            success: true,
            message,
            data,
            timestamp: new Date().toISOString(),
        });
    }

    static error(res: Response, message: string, error?: any, statusCode = 400): Response<IApiResponse> {
        return res.status(statusCode).json({
            success: false,
            message,
            error,
            timestamp: new Date().toISOString(),
        });
    }
}
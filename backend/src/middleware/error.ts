import { Request, Response, NextFunction } from 'express';

export const errorHandler = (err: Error & { statusCode?: number; errors?: unknown }, req: Request, res: Response, next: NextFunction): void => {
  console.error(err.stack);

  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' ? { stack: err.stack } : {}),
    ...(err.errors ? { errors: err.errors } : {}),
  });
};

export const notFound = (req: Request, res: Response): void => {
  res.status(404).json({ success: false, message: `Route ${req.originalUrl} not found` });
};

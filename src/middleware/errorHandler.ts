import { Request, Response, NextFunction } from 'express';

import { CustomError } from '../utils/response/custom-error/CustomError';

export const errorHandler = (err: CustomError, req: Request, res: Response, next: NextFunction) => {
  // The stack trace reveals server paths, so it is not sent to the client.
  const { stack, ...body } = err.JSON;
  return res.status(err.HttpStatusCode).json(body);
};

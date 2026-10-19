import { Request, Response, NextFunction } from 'express';

import { ReviewService } from 'services/ReviewService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await new ReviewService().findAll();
    res.customSuccess(200, 'List of reviews.', reviews);
  } catch (err) {
    return next(toCustomError(err));
  }
};

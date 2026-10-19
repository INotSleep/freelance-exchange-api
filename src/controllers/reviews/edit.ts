import { Request, Response, NextFunction } from 'express';

import { ReviewService } from 'services/ReviewService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const review = await new ReviewService().update(id, req.body);
    res.customSuccess(200, 'Review successfully updated.', review);
  } catch (err) {
    return next(toCustomError(err));
  }
};

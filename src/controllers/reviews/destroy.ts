import { Request, Response, NextFunction } from 'express';

import { ReviewService } from 'services/ReviewService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    await new ReviewService().delete(id);
    res.customSuccess(200, 'Review successfully deleted.');
  } catch (err) {
    return next(toCustomError(err));
  }
};

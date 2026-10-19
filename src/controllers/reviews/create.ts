import { Request, Response, NextFunction } from 'express';

import { ReviewResponseDTO } from 'dto/ReviewResponseDTO';
import { ReviewService } from 'services/ReviewService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const review = await new ReviewService().create(req.body);
    res.customSuccess(201, 'Review successfully created.', new ReviewResponseDTO(review));
  } catch (err) {
    return next(toCustomError(err));
  }
};

import { Request, Response, NextFunction } from 'express';

import { ReviewResponseDTO } from 'dto/ReviewResponseDTO';
import { ReviewService } from 'services/ReviewService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const reviews = await new ReviewService().findAll();
    res.customSuccess(
      200,
      'List of reviews.',
      reviews.map((review) => new ReviewResponseDTO(review)),
    );
  } catch (err) {
    return next(toCustomError(err));
  }
};

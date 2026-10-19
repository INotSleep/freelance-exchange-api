import { Request, Response, NextFunction } from 'express';

import { checkHasAnyField, checkInt, checkKnownFields, checkString } from 'middleware/validation/rules';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['rating', 'reviewText'];

export const validatorEditReview = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkHasAnyField(errorsValidation, body, FIELDS);
  checkInt(errorsValidation, 'rating', body.rating, { min: 1, max: 5 });
  checkString(errorsValidation, 'reviewText', body.reviewText, { max: 4096 });

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Edit review validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

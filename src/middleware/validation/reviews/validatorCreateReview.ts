import { Request, Response, NextFunction } from 'express';

import {
  checkDifferent,
  checkInt,
  checkKnownFields,
  checkLogin,
  checkString,
  checkUuid,
} from 'middleware/validation/rules';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['recipientProfileLogin', 'authorProfileLogin', 'taskId', 'rating', 'reviewText'];

export const validatorCreateReview = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkLogin(errorsValidation, 'recipientProfileLogin', body.recipientProfileLogin, { required: true });
  checkLogin(errorsValidation, 'authorProfileLogin', body.authorProfileLogin, { required: true });
  checkUuid(errorsValidation, 'taskId', body.taskId, { required: true });
  checkInt(errorsValidation, 'rating', body.rating, { required: true, min: 1, max: 5 });
  checkString(errorsValidation, 'reviewText', body.reviewText, { max: 4096 });
  checkDifferent(
    errorsValidation,
    'recipientProfileLogin',
    body.authorProfileLogin,
    body.recipientProfileLogin,
    'A profile cannot review itself',
  );

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Create review validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

import { Request, Response, NextFunction } from 'express';

import { checkHasAnyField, checkKnownFields, checkString } from 'middleware/validation/rules';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['description'];

export const validatorEditSkill = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkHasAnyField(errorsValidation, body, FIELDS);
  checkString(errorsValidation, 'description', body.description, { max: 512 });

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(400, 'Validation', 'Edit skill validation error', null, null, errorsValidation);
    return next(customError);
  }
  return next();
};

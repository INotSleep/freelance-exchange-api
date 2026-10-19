import { Request, Response, NextFunction } from 'express';

import { checkKnownFields, checkString } from 'middleware/validation/rules';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['name', 'description'];

export const validatorCreateSkill = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkString(errorsValidation, 'name', body.name, { required: true, max: 64 });
  checkString(errorsValidation, 'description', body.description, { max: 512 });

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Create skill validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

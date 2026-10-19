import { Request, Response, NextFunction } from 'express';

import { checkEnum, checkHasAnyField, checkKnownFields, checkSkills, checkString } from 'middleware/validation/rules';
import { ProfileStatus, ProfileType } from 'orm/entities/freelance/types';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['altName', 'name', 'type', 'description', 'country', 'status', 'skills'];

export const validatorEditProfile = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkHasAnyField(errorsValidation, body, FIELDS);
  checkString(errorsValidation, 'altName', body.altName, { max: 256 });
  checkString(errorsValidation, 'name', body.name, { max: 512 });
  checkEnum(errorsValidation, 'type', body.type, ProfileType);
  checkString(errorsValidation, 'description', body.description, { max: 4096 });
  checkString(errorsValidation, 'country', body.country, { max: 128 });
  checkEnum(errorsValidation, 'status', body.status, ProfileStatus);
  checkSkills(errorsValidation, 'skills', body.skills);

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Edit profile validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

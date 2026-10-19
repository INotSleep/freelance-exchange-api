import { Request, Response, NextFunction } from 'express';

import {
  checkAmount,
  checkDate,
  checkDateTime,
  checkEnum,
  checkHasAnyField,
  checkKnownFields,
  checkLogin,
  checkSkills,
  checkString,
} from 'middleware/validation/rules';
import { TaskStatus } from 'orm/entities/freelance/types';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = [
  'customerProfileLogin',
  'title',
  'description',
  'budget',
  'deadline',
  'status',
  'completedAt',
  'skills',
];

export const validatorEditTask = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkHasAnyField(errorsValidation, body, FIELDS);
  checkLogin(errorsValidation, 'customerProfileLogin', body.customerProfileLogin);
  checkString(errorsValidation, 'title', body.title, { max: 256 });
  checkString(errorsValidation, 'description', body.description, { max: 4096 });
  checkAmount(errorsValidation, 'budget', body.budget);
  checkDate(errorsValidation, 'deadline', body.deadline);
  checkEnum(errorsValidation, 'status', body.status, TaskStatus);
  checkDateTime(errorsValidation, 'completedAt', body.completedAt);
  checkSkills(errorsValidation, 'skills', body.skills);

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(400, 'Validation', 'Edit task validation error', null, null, errorsValidation);
    return next(customError);
  }
  return next();
};

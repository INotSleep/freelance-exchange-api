import { Request, Response, NextFunction } from 'express';

import {
  checkAmount,
  checkDateTime,
  checkEnum,
  checkHasAnyField,
  checkKnownFields,
  checkString,
} from 'middleware/validation/rules';
import { BidStatus } from 'orm/entities/freelance/types';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['proposalText', 'proposedAmount', 'status', 'decidedAt'];

export const validatorEditTaskBid = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkHasAnyField(errorsValidation, body, FIELDS);
  checkString(errorsValidation, 'proposalText', body.proposalText, { max: 4096 });
  checkAmount(errorsValidation, 'proposedAmount', body.proposedAmount);
  checkEnum(errorsValidation, 'status', body.status, BidStatus);
  checkDateTime(errorsValidation, 'decidedAt', body.decidedAt);

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Edit task bid validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

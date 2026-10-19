import { Request, Response, NextFunction } from 'express';

import {
  checkAmount,
  checkDateTime,
  checkEnum,
  checkKnownFields,
  checkLogin,
  checkString,
  checkUuid,
} from 'middleware/validation/rules';
import { BidStatus } from 'orm/entities/freelance/types';
import { CustomError } from 'utils/response/custom-error/CustomError';
import { ErrorValidation } from 'utils/response/custom-error/types';

const FIELDS = ['taskId', 'executorProfileLogin', 'proposalText', 'proposedAmount', 'status', 'decidedAt'];

export const validatorCreateTaskBid = (req: Request, res: Response, next: NextFunction) => {
  const body = req.body ?? {};
  const errorsValidation: ErrorValidation[] = [];

  checkKnownFields(errorsValidation, body, FIELDS);
  checkUuid(errorsValidation, 'taskId', body.taskId, { required: true });
  checkLogin(errorsValidation, 'executorProfileLogin', body.executorProfileLogin, { required: true });
  checkString(errorsValidation, 'proposalText', body.proposalText, { required: true, max: 4096 });
  checkAmount(errorsValidation, 'proposedAmount', body.proposedAmount, { required: true });
  checkEnum(errorsValidation, 'status', body.status, BidStatus);
  checkDateTime(errorsValidation, 'decidedAt', body.decidedAt);

  if (errorsValidation.length !== 0) {
    const customError = new CustomError(
      400,
      'Validation',
      'Create task bid validation error',
      null,
      null,
      errorsValidation,
    );
    return next(customError);
  }
  return next();
};

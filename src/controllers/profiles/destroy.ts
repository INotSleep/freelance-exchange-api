import { Request, Response, NextFunction } from 'express';

import { ProfileService } from 'services/ProfileService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  const { login } = req.params;

  try {
    await new ProfileService().delete(login);
    res.customSuccess(200, 'Profile successfully deleted.');
  } catch (err) {
    return next(toCustomError(err));
  }
};

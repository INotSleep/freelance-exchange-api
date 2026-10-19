import { Request, Response, NextFunction } from 'express';

import { ProfileService } from 'services/ProfileService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profiles = await new ProfileService().findAll();
    res.customSuccess(200, 'List of profiles.', profiles);
  } catch (err) {
    return next(toCustomError(err));
  }
};

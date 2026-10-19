import { Request, Response, NextFunction } from 'express';

import { ProfileResponseDTO } from 'dto/ProfileResponseDTO';
import { ProfileService } from 'services/ProfileService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  const { login } = req.params;

  try {
    const profile = await new ProfileService().findOne(login);
    res.customSuccess(200, 'Profile found.', new ProfileResponseDTO(profile));
  } catch (err) {
    return next(toCustomError(err));
  }
};

import { Request, Response, NextFunction } from 'express';

import { ProfileResponseDTO } from 'dto/ProfileResponseDTO';
import { ProfileService } from 'services/ProfileService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await new ProfileService().create(req.body);
    res.customSuccess(201, 'Profile successfully created.', new ProfileResponseDTO(profile));
  } catch (err) {
    return next(toCustomError(err));
  }
};

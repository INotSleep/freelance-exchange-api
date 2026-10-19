import { Request, Response, NextFunction } from 'express';

import { ProfileResponseDTO } from 'dto/ProfileResponseDTO';
import { ProfileService } from 'services/ProfileService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profiles = await new ProfileService().findAll();
    res.customSuccess(
      200,
      'List of profiles.',
      profiles.map((profile) => new ProfileResponseDTO(profile)),
    );
  } catch (err) {
    return next(toCustomError(err));
  }
};

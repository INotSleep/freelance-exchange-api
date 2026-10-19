import { Request, Response, NextFunction } from 'express';

import { SkillService } from 'services/SkillService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const skills = await new SkillService().findAll();
    res.customSuccess(200, 'List of skills.', skills);
  } catch (err) {
    return next(toCustomError(err));
  }
};

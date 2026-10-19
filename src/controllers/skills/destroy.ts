import { Request, Response, NextFunction } from 'express';

import { SkillService } from 'services/SkillService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  const { name } = req.params;

  try {
    await new SkillService().delete(name);
    res.customSuccess(200, 'Skill successfully deleted.');
  } catch (err) {
    return next(toCustomError(err));
  }
};

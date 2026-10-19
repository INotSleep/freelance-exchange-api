import { Request, Response, NextFunction } from 'express';

import { SkillResponseDTO } from 'dto/SkillResponseDTO';
import { SkillService } from 'services/SkillService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const skill = await new SkillService().create(req.body);
    res.customSuccess(201, 'Skill successfully created.', new SkillResponseDTO(skill));
  } catch (err) {
    return next(toCustomError(err));
  }
};

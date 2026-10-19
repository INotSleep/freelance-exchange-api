import { Request, Response, NextFunction } from 'express';

import { SkillResponseDTO } from 'dto/SkillResponseDTO';
import { SkillService } from 'services/SkillService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  const { name } = req.params;

  try {
    const skill = await new SkillService().update(name, req.body);
    res.customSuccess(200, 'Skill successfully updated.', new SkillResponseDTO(skill));
  } catch (err) {
    return next(toCustomError(err));
  }
};

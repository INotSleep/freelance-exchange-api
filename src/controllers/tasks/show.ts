import { Request, Response, NextFunction } from 'express';

import { TaskResponseDTO } from 'dto/TaskResponseDTO';
import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const task = await new TaskService().findOne(id);
    res.customSuccess(200, 'Task found.', new TaskResponseDTO(task));
  } catch (err) {
    return next(toCustomError(err));
  }
};

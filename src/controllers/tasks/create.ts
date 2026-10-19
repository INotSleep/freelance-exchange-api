import { Request, Response, NextFunction } from 'express';

import { TaskResponseDTO } from 'dto/TaskResponseDTO';
import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const task = await new TaskService().create(req.body);
    res.customSuccess(201, 'Task successfully created.', new TaskResponseDTO(task));
  } catch (err) {
    return next(toCustomError(err));
  }
};

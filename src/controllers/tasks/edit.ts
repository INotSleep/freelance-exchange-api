import { Request, Response, NextFunction } from 'express';

import { TaskResponseDTO } from 'dto/TaskResponseDTO';
import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    const task = await new TaskService().update(id, req.body);
    res.customSuccess(200, 'Task successfully updated.', new TaskResponseDTO(task));
  } catch (err) {
    return next(toCustomError(err));
  }
};

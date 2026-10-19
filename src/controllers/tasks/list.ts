import { Request, Response, NextFunction } from 'express';

import { TaskResponseDTO } from 'dto/TaskResponseDTO';
import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tasks = await new TaskService().findAll();
    res.customSuccess(
      200,
      'List of tasks.',
      tasks.map((task) => new TaskResponseDTO(task)),
    );
  } catch (err) {
    return next(toCustomError(err));
  }
};

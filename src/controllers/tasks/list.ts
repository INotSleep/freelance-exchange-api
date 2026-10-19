import { Request, Response, NextFunction } from 'express';

import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tasks = await new TaskService().findAll();
    res.customSuccess(200, 'List of tasks.', tasks);
  } catch (err) {
    return next(toCustomError(err));
  }
};

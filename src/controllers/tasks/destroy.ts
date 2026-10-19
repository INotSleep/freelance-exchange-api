import { Request, Response, NextFunction } from 'express';

import { TaskService } from 'services/TaskService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  const { id } = req.params;

  try {
    await new TaskService().delete(id);
    res.customSuccess(200, 'Task successfully deleted.');
  } catch (err) {
    return next(toCustomError(err));
  }
};

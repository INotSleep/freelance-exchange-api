import { Request, Response, NextFunction } from 'express';

import { TaskBidService } from 'services/TaskBidService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const destroy = async (req: Request, res: Response, next: NextFunction) => {
  const { taskId, executorProfileLogin } = req.params;

  try {
    await new TaskBidService().delete(taskId, executorProfileLogin);
    res.customSuccess(200, 'Task bid successfully deleted.');
  } catch (err) {
    return next(toCustomError(err));
  }
};

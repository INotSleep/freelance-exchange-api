import { Request, Response, NextFunction } from 'express';

import { TaskBidService } from 'services/TaskBidService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const show = async (req: Request, res: Response, next: NextFunction) => {
  const { taskId, executorProfileLogin } = req.params;

  try {
    const taskBid = await new TaskBidService().findOne(taskId, executorProfileLogin);
    res.customSuccess(200, 'Task bid found.', taskBid);
  } catch (err) {
    return next(toCustomError(err));
  }
};

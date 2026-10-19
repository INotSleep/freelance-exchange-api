import { Request, Response, NextFunction } from 'express';

import { TaskBidResponseDTO } from 'dto/TaskBidResponseDTO';
import { TaskBidService } from 'services/TaskBidService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const edit = async (req: Request, res: Response, next: NextFunction) => {
  const { taskId, executorProfileLogin } = req.params;

  try {
    const taskBid = await new TaskBidService().update(taskId, executorProfileLogin, req.body);
    res.customSuccess(200, 'Task bid successfully updated.', new TaskBidResponseDTO(taskBid));
  } catch (err) {
    return next(toCustomError(err));
  }
};

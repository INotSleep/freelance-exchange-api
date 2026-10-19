import { Request, Response, NextFunction } from 'express';

import { TaskBidResponseDTO } from 'dto/TaskBidResponseDTO';
import { TaskBidService } from 'services/TaskBidService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const create = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskBid = await new TaskBidService().create(req.body);
    res.customSuccess(201, 'Task bid successfully created.', new TaskBidResponseDTO(taskBid));
  } catch (err) {
    return next(toCustomError(err));
  }
};

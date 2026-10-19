import { Request, Response, NextFunction } from 'express';

import { TaskBidResponseDTO } from 'dto/TaskBidResponseDTO';
import { TaskBidService } from 'services/TaskBidService';
import { toCustomError } from 'utils/response/custom-error/toCustomError';

export const list = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const taskBids = await new TaskBidService().findAll();
    res.customSuccess(
      200,
      'List of task bids.',
      taskBids.map((taskBid) => new TaskBidResponseDTO(taskBid)),
    );
  } catch (err) {
    return next(toCustomError(err));
  }
};

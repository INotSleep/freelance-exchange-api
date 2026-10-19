import { TaskBid } from 'orm/entities/freelance/TaskBid';

import { mapOne, toNumber } from './helpers';
import { ProfileSummaryDTO, TaskSummaryDTO } from './summaries';

export class TaskBidResponseDTO {
  taskId: string;
  task?: TaskSummaryDTO | null;
  executorLogin: string;
  executor?: ProfileSummaryDTO | null;
  proposal: string;
  amount: number | null;
  status: string;
  submittedAt: Date;
  decidedAt: Date | null;

  constructor(bid: TaskBid) {
    this.taskId = bid.taskId;
    this.task = mapOne(bid.task, (task) => new TaskSummaryDTO(task));
    this.executorLogin = bid.executorProfileLogin;
    this.executor = mapOne(bid.executorProfile, (profile) => new ProfileSummaryDTO(profile));
    this.proposal = bid.proposalText;
    this.amount = toNumber(bid.proposedAmount);
    this.status = bid.status;
    this.submittedAt = bid.submittedAt;
    this.decidedAt = bid.decidedAt;
  }
}

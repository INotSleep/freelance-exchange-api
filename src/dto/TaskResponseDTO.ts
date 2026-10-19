import { Task } from 'orm/entities/freelance/Task';

import { mapMany, mapOne, toNumber } from './helpers';
import { ReviewResponseDTO } from './ReviewResponseDTO';
import { ProfileSummaryDTO } from './summaries';
import { TaskBidResponseDTO } from './TaskBidResponseDTO';

export class TaskResponseDTO {
  id: string;
  title: string;
  description: string;
  budget: number | null;
  deadline: string;
  status: string;
  customerLogin: string;
  customer?: ProfileSummaryDTO | null;
  skills?: string[];
  bids?: TaskBidResponseDTO[];
  reviews?: ReviewResponseDTO[];
  createdAt: Date;
  completedAt: Date | null;

  constructor(task: Task) {
    this.id = task.id;
    this.title = task.title;
    this.description = task.description;
    this.budget = toNumber(task.budget);
    this.deadline = task.deadline;
    this.status = task.status;
    this.customerLogin = task.customerProfileLogin;
    this.customer = mapOne(task.customerProfile, (profile) => new ProfileSummaryDTO(profile));
    this.skills = mapMany(task.skills, (skill) => skill.name);
    this.bids = mapMany(task.bids, (bid) => new TaskBidResponseDTO(bid));
    this.reviews = mapMany(task.reviews, (review) => new ReviewResponseDTO(review));
    this.createdAt = task.createdAt;
    this.completedAt = task.completedAt;
  }
}

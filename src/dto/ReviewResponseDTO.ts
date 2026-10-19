import { Review } from 'orm/entities/freelance/Review';

import { mapOne } from './helpers';
import { ProfileSummaryDTO, TaskSummaryDTO } from './summaries';

export class ReviewResponseDTO {
  id: string;
  taskId: string;
  task?: TaskSummaryDTO | null;
  authorLogin: string;
  author?: ProfileSummaryDTO | null;
  recipientLogin: string;
  recipient?: ProfileSummaryDTO | null;
  rating: number;
  text: string | null;
  createdAt: Date;

  constructor(review: Review) {
    this.id = review.id;
    this.taskId = review.taskId;
    this.task = mapOne(review.task, (task) => new TaskSummaryDTO(task));
    this.authorLogin = review.authorProfileLogin;
    this.author = mapOne(review.authorProfile, (profile) => new ProfileSummaryDTO(profile));
    this.recipientLogin = review.recipientProfileLogin;
    this.recipient = mapOne(review.recipientProfile, (profile) => new ProfileSummaryDTO(profile));
    this.rating = review.rating;
    this.text = review.reviewText;
    this.createdAt = review.createdAt;
  }
}

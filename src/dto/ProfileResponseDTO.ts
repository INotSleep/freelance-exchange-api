import { Profile } from 'orm/entities/freelance/Profile';

import { mapMany } from './helpers';
import { ReviewResponseDTO } from './ReviewResponseDTO';
import { TaskBidResponseDTO } from './TaskBidResponseDTO';
import { TaskResponseDTO } from './TaskResponseDTO';

export class ProfileResponseDTO {
  login: string;
  name: string;
  altName: string | null;
  type: string;
  description: string | null;
  country: string;
  status: string;
  skills?: string[];
  tasks?: TaskResponseDTO[];
  bids?: TaskBidResponseDTO[];
  receivedReviews?: ReviewResponseDTO[];
  createdAt: Date;

  constructor(profile: Profile) {
    this.login = profile.userLogin;
    this.name = profile.name;
    this.altName = profile.altName;
    this.type = profile.type;
    this.description = profile.description;
    this.country = profile.country;
    this.status = profile.status;
    this.skills = mapMany(profile.skills, (skill) => skill.name);
    this.tasks = mapMany(profile.tasks, (task) => new TaskResponseDTO(task));
    this.bids = mapMany(profile.bids, (bid) => new TaskBidResponseDTO(bid));
    this.receivedReviews = mapMany(profile.receivedReviews, (review) => new ReviewResponseDTO(review));
    this.createdAt = profile.createdAt;
  }
}

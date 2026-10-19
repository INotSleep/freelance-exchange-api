import { Profile } from 'orm/entities/freelance/Profile';
import { Task } from 'orm/entities/freelance/Task';

import { mapOne, toNumber } from './helpers';

// Short versions of entities that appear inside other responses.

export class ProfileSummaryDTO {
  login: string;
  name: string;
  type: string;
  country: string;
  status: string;

  constructor(profile: Profile) {
    this.login = profile.userLogin;
    this.name = profile.name;
    this.type = profile.type;
    this.country = profile.country;
    this.status = profile.status;
  }
}

export class TaskSummaryDTO {
  id: string;
  title: string;
  status: string;
  budget: number | null;
  customer?: ProfileSummaryDTO | null;

  constructor(task: Task) {
    this.id = task.id;
    this.title = task.title;
    this.status = task.status;
    this.budget = toNumber(task.budget);
    this.customer = mapOne(task.customerProfile, (profile) => new ProfileSummaryDTO(profile));
  }
}

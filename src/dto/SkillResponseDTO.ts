import { Skill } from 'orm/entities/freelance/Skill';

import { mapMany } from './helpers';
import { ProfileSummaryDTO, TaskSummaryDTO } from './summaries';

export class SkillResponseDTO {
  name: string;
  description: string | null;
  profiles?: ProfileSummaryDTO[];
  tasks?: TaskSummaryDTO[];

  constructor(skill: Skill) {
    this.name = skill.name;
    this.description = skill.description;
    this.profiles = mapMany(skill.profiles, (profile) => new ProfileSummaryDTO(profile));
    this.tasks = mapMany(skill.tasks, (task) => new TaskSummaryDTO(task));
  }
}

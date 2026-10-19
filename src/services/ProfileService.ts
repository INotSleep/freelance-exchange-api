import { getRepository, Repository } from 'typeorm';

import { Profile } from 'orm/entities/freelance/Profile';
import { Skill } from 'orm/entities/freelance/Skill';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['userLogin', 'altName', 'name', 'type', 'description', 'country', 'status'];
const EDIT_FIELDS = ['altName', 'name', 'type', 'description', 'country', 'status'];
const LIST_RELATIONS = ['skills'];
const RELATIONS = ['skills', 'tasks', 'bids', 'bids.task', 'receivedReviews', 'receivedReviews.authorProfile'];

export class ProfileService {
  private repository: Repository<Profile> = getRepository(Profile);

  async findAll(): Promise<Profile[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { createdAt: 'DESC' } });
  }

  async findOne(login: string): Promise<Profile> {
    const profile = await this.repository.findOne({ where: { userLogin: login }, relations: RELATIONS });
    if (!profile) {
      throw new CustomError(404, 'General', `Profile '${login}' not found.`, ['Profile not found.']);
    }
    return profile;
  }

  async create(data: Record<string, any>): Promise<Profile> {
    const profile = this.repository.create(pickFields(data, CREATE_FIELDS));
    if (Array.isArray(data.skills)) {
      profile.skills = data.skills.map((name: string) => ({ name } as Skill));
    }

    const existing = await this.repository.findOne({ where: { userLogin: profile.userLogin } });
    if (existing) {
      throw new CustomError(409, 'General', 'Profile already exists.', ['Profile already exists.']);
    }

    await this.repository.save(profile);
    return this.findOne(profile.userLogin);
  }

  async update(login: string, data: Record<string, any>): Promise<Profile> {
    const profile = await this.repository.findOne({ where: { userLogin: login } });
    if (!profile) {
      throw new CustomError(404, 'General', `Profile '${login}' not found.`, ['Profile not found.']);
    }

    this.repository.merge(profile, pickFields(data, EDIT_FIELDS));
    if (Array.isArray(data.skills)) {
      profile.skills = data.skills.map((name: string) => ({ name } as Skill));
    }
    await this.repository.save(profile);
    return this.findOne(login);
  }

  async delete(login: string): Promise<void> {
    const result = await this.repository.delete({ userLogin: login });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Profile '${login}' not found.`, ['Profile not found.']);
    }
  }
}

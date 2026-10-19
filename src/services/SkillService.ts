import { getRepository, Repository } from 'typeorm';

import { Skill } from 'orm/entities/freelance/Skill';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['name', 'description'];
const EDIT_FIELDS = ['description'];
const LIST_RELATIONS = [];
const RELATIONS = ['profiles', 'tasks'];

export class SkillService {
  private repository: Repository<Skill> = getRepository(Skill);

  async findAll(): Promise<Skill[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { name: 'ASC' } });
  }

  async findOne(name: string): Promise<Skill> {
    const skill = await this.repository.findOne({ where: { name }, relations: RELATIONS });
    if (!skill) {
      throw new CustomError(404, 'General', `Skill '${name}' not found.`, ['Skill not found.']);
    }
    return skill;
  }

  async create(data: Record<string, any>): Promise<Skill> {
    const skill = this.repository.create(pickFields(data, CREATE_FIELDS));

    const existing = await this.repository.findOne({ where: { name: skill.name } });
    if (existing) {
      throw new CustomError(409, 'General', 'Skill already exists.', ['Skill already exists.']);
    }

    await this.repository.save(skill);
    return this.findOne(skill.name);
  }

  async update(name: string, data: Record<string, any>): Promise<Skill> {
    const skill = await this.repository.findOne({ where: { name } });
    if (!skill) {
      throw new CustomError(404, 'General', `Skill '${name}' not found.`, ['Skill not found.']);
    }

    this.repository.merge(skill, pickFields(data, EDIT_FIELDS));
    await this.repository.save(skill);
    return this.findOne(name);
  }

  async delete(name: string): Promise<void> {
    const result = await this.repository.delete({ name });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Skill '${name}' not found.`, ['Skill not found.']);
    }
  }
}

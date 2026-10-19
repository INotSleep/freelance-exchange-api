import { getRepository, Repository } from 'typeorm';

import { Skill } from 'orm/entities/freelance/Skill';
import { Task } from 'orm/entities/freelance/Task';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['customerProfileLogin', 'title', 'description', 'budget', 'deadline', 'status', 'completedAt'];
const EDIT_FIELDS = ['customerProfileLogin', 'title', 'description', 'budget', 'deadline', 'status', 'completedAt'];
const LIST_RELATIONS = ['customerProfile', 'skills'];
const RELATIONS = ['customerProfile', 'skills', 'bids', 'bids.executorProfile', 'reviews', 'reviews.authorProfile'];

export class TaskService {
  private repository: Repository<Task> = getRepository(Task);

  async findAll(): Promise<Task[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Task> {
    const task = await this.repository.findOne({ where: { id }, relations: RELATIONS });
    if (!task) {
      throw new CustomError(404, 'General', `Task '${id}' not found.`, ['Task not found.']);
    }
    return task;
  }

  async create(data: Record<string, any>): Promise<Task> {
    const task = this.repository.create(pickFields(data, CREATE_FIELDS));
    if (Array.isArray(data.skills)) {
      task.skills = data.skills.map((name: string) => ({ name } as Skill));
    }

    await this.repository.save(task);
    return this.findOne(task.id);
  }

  async update(id: string, data: Record<string, any>): Promise<Task> {
    const task = await this.repository.findOne({ where: { id } });
    if (!task) {
      throw new CustomError(404, 'General', `Task '${id}' not found.`, ['Task not found.']);
    }

    this.repository.merge(task, pickFields(data, EDIT_FIELDS));
    if (Array.isArray(data.skills)) {
      task.skills = data.skills.map((name: string) => ({ name } as Skill));
    }
    await this.repository.save(task);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const result = await this.repository.delete({ id });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Task '${id}' not found.`, ['Task not found.']);
    }
  }
}

import { getRepository, Repository } from 'typeorm';

import { Task } from 'orm/entities/freelance/Task';
import { TaskBid } from 'orm/entities/freelance/TaskBid';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['taskId', 'executorProfileLogin', 'proposalText', 'proposedAmount', 'status', 'decidedAt'];
const EDIT_FIELDS = ['proposalText', 'proposedAmount', 'status', 'decidedAt'];
const LIST_RELATIONS = ['task', 'executorProfile'];
const RELATIONS = ['task', 'task.customerProfile', 'executorProfile'];

export class TaskBidService {
  private repository: Repository<TaskBid> = getRepository(TaskBid);

  async findAll(): Promise<TaskBid[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { submittedAt: 'DESC' } });
  }

  async findOne(taskId: string, executorProfileLogin: string): Promise<TaskBid> {
    const taskBid = await this.repository.findOne({ where: { taskId, executorProfileLogin }, relations: RELATIONS });
    if (!taskBid) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }
    return taskBid;
  }

  async create(data: Record<string, any>): Promise<TaskBid> {
    const taskBid = this.repository.create(pickFields(data, CREATE_FIELDS));

    const task = await getRepository(Task).findOne({ where: { id: taskBid.taskId } });
    if (task && task.customerProfileLogin === taskBid.executorProfileLogin) {
      throw new CustomError(400, 'General', 'Customer cannot bid on own task.', [
        `Profile '${taskBid.executorProfileLogin}' is the customer of this task.`,
      ]);
    }

    const existing = await this.repository.findOne({
      where: { taskId: taskBid.taskId, executorProfileLogin: taskBid.executorProfileLogin },
    });
    if (existing) {
      throw new CustomError(409, 'General', 'Task bid already exists.', ['Task bid already exists.']);
    }

    await this.repository.save(taskBid);
    return this.findOne(taskBid.taskId, taskBid.executorProfileLogin);
  }

  async update(taskId: string, executorProfileLogin: string, data: Record<string, any>): Promise<TaskBid> {
    const taskBid = await this.repository.findOne({ where: { taskId, executorProfileLogin } });
    if (!taskBid) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }

    this.repository.merge(taskBid, pickFields(data, EDIT_FIELDS));
    await this.repository.save(taskBid);
    return this.findOne(taskId, executorProfileLogin);
  }

  async delete(taskId: string, executorProfileLogin: string): Promise<void> {
    const result = await this.repository.delete({ taskId, executorProfileLogin });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Task bid '${taskId}/${executorProfileLogin}' not found.`, [
        'Task bid not found.',
      ]);
    }
  }
}

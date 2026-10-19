import { getRepository, Repository } from 'typeorm';

import { Review } from 'orm/entities/freelance/Review';
import { Task } from 'orm/entities/freelance/Task';
import { pickFields } from 'utils/pickFields';
import { CustomError } from 'utils/response/custom-error/CustomError';

const CREATE_FIELDS = ['recipientProfileLogin', 'authorProfileLogin', 'taskId', 'rating', 'reviewText'];
const EDIT_FIELDS = ['rating', 'reviewText'];
const LIST_RELATIONS = ['task', 'authorProfile', 'recipientProfile'];
const RELATIONS = ['task', 'authorProfile', 'recipientProfile'];

export class ReviewService {
  private repository: Repository<Review> = getRepository(Review);

  async findAll(): Promise<Review[]> {
    return this.repository.find({ relations: LIST_RELATIONS, order: { createdAt: 'DESC' } });
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.repository.findOne({ where: { id }, relations: RELATIONS });
    if (!review) {
      throw new CustomError(404, 'General', `Review '${id}' not found.`, ['Review not found.']);
    }
    return review;
  }

  async create(data: Record<string, any>): Promise<Review> {
    const review = this.repository.create(pickFields(data, CREATE_FIELDS));

    const task = await getRepository(Task).findOne({ where: { id: review.taskId }, relations: ['bids'] });
    if (task) {
      const participants = [task.customerProfileLogin, ...task.bids.map((bid) => bid.executorProfileLogin)];
      if (!participants.includes(review.authorProfileLogin) || !participants.includes(review.recipientProfileLogin)) {
        throw new CustomError(400, 'General', 'Review author and recipient must take part in the task.', [
          'Only the customer and executors who bid on the task can review each other.',
        ]);
      }
    }

    await this.repository.save(review);
    return this.findOne(review.id);
  }

  async update(id: string, data: Record<string, any>): Promise<Review> {
    const review = await this.repository.findOne({ where: { id } });
    if (!review) {
      throw new CustomError(404, 'General', `Review '${id}' not found.`, ['Review not found.']);
    }

    this.repository.merge(review, pickFields(data, EDIT_FIELDS));
    await this.repository.save(review);
    return this.findOne(id);
  }

  async delete(id: string): Promise<void> {
    const result = await this.repository.delete({ id });
    if (!result.affected) {
      throw new CustomError(404, 'General', `Review '${id}' not found.`, ['Review not found.']);
    }
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Comment } from './comment.entity';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Task } from '../tasks/task.entity';

@Injectable()
export class CommentsService {
  constructor(
    @InjectRepository(Comment)
    private commentsRepository: Repository<Comment>,
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  /**
   * Создание комментария
   * Только пользователь с ролью 'author' может создавать комментарии
   */
  async create(createCommentDto: CreateCommentDto, userId: string): Promise<Comment> {
    // Проверяем существование задачи
    const task = await this.tasksRepository.findOne({
      where: { id: createCommentDto.taskId },
    });

    if (!task) {
      throw new NotFoundException(`Задача с ID ${createCommentDto.taskId} не найдена`);
    }

    const comment = this.commentsRepository.create({
      ...createCommentDto,
      userId,
    });

    return this.commentsRepository.save(comment);
  }

  /**
   * Получение списка комментариев к задаче
   * Комментарии сортируются по дате (новые первыми)
   */
  async findByTaskId(taskId: string): Promise<Comment[]> {
    // Проверяем существование задачи
    const task = await this.tasksRepository.findOne({
      where: { id: taskId },
    });

    if (!task) {
      throw new NotFoundException(`Задача с ID ${taskId} не найдена`);
    }

    return this.commentsRepository.find({
      where: { taskId },
      order: { createdAt: 'DESC' },
      relations: ['user'],
    });
  }

  /**
   * Получение комментария по ID
   */
  async findOne(id: string): Promise<Comment> {
    const comment = await this.commentsRepository.findOne({
      where: { id },
      relations: ['user', 'task'],
    });

    if (!comment) {
      throw new NotFoundException(`Комментарий с ID ${id} не найден`);
    }

    return comment;
  }

  /**
   * Редактирование комментария
   * Только автор комментария может его редактировать
   */
  async update(id: string, updateCommentDto: UpdateCommentDto, userId: string): Promise<Comment> {
    const comment = await this.findOne(id);

    if (comment.userId !== userId) {
      throw new ForbiddenException('Вы можете редактировать только свои комментарии');
    }

    comment.text = updateCommentDto.text;
    return this.commentsRepository.save(comment);
  }

  /**
   * Удаление комментария
   * Только автор комментария может его удалить
   */
  async remove(id: string, userId: string): Promise<void> {
    const comment = await this.findOne(id);

    if (comment.userId !== userId) {
      throw new ForbiddenException('Вы можете удалять только свои комментарии');
    }

    await this.commentsRepository.delete(id);
  }
}

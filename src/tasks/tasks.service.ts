import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Task } from './task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private tasksRepository: Repository<Task>,
  ) {}

  /**
   * Создание задачи
   * Только пользователь с ролью 'user' может создавать задачи
   */
  async create(createTaskDto: CreateTaskDto, userId: string): Promise<Task> {
    const task = this.tasksRepository.create({
      ...createTaskDto,
      userId,
    });

    return this.tasksRepository.save(task);
  }

  /**
   * Получение всех задач
   * Задачи сортируются по дате (новые первыми)
   */
  async findAll(): Promise<Task[]> {
    return this.tasksRepository.find({
      order: { createdAt: 'DESC' },
      relations: ['user', 'comments'],
    });
  }

  /**
   * Получение задачи по ID
   */
  async findOne(id: string): Promise<Task> {
    const task = await this.tasksRepository.findOne({
      where: { id },
      relations: ['user', 'comments'],
    });

    if (!task) {
      throw new NotFoundException(`Задача с ID ${id} не найдена`);
    }

    return task;
  }

  /**
   * Редактирование задачи
   * Только владелец задачи может её редактировать
   */
  async update(
    id: string,
    updateTaskDto: UpdateTaskDto,
    userId: string,
  ): Promise<Task> {
    const task = await this.findOne(id);

    if (task.userId !== userId) {
      throw new ForbiddenException('Вы можете редактировать только свои задачи');
    }

    Object.assign(task, updateTaskDto);
    return this.tasksRepository.save(task);
  }

  /**
   * Удаление задачи
   * Только владелец задачи может её удалить
   */
  async remove(id: string, userId: string): Promise<void> {
    const task = await this.findOne(id);

    if (task.userId !== userId) {
      throw new ForbiddenException('Вы можете удалять только свои задачи');
    }

    await this.tasksRepository.delete(id);
  }
}

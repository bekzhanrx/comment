import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  ParseUUIDPipe,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiParam, ApiQuery } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../users/user.entity';

@ApiTags('comments')
@ApiBearerAuth('JWT-auth')
@Controller('comments')
@UseGuards(JwtAuthGuard, RolesGuard)
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @Roles(UserRole.AUTHOR)
  @ApiOperation({ summary: 'Создать комментарий (только для роли author)' })
  @ApiResponse({ status: 201, description: 'Комментарий успешно создан' })
  @ApiResponse({ status: 403, description: 'Нет прав (требуется роль author)' })
  @ApiResponse({ status: 404, description: 'Задача не найдена' })
  create(
    @Body() createCommentDto: CreateCommentDto,
    @CurrentUser() user: { id: string; role: UserRole },
  ) {
    return this.commentsService.create(createCommentDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Получить список комментариев к задаче' })
  @ApiQuery({ name: 'task_id', description: 'UUID задачи', required: true })
  @ApiResponse({ status: 200, description: 'Список комментариев (отсортированы по дате, новые первыми)' })
  @ApiResponse({ status: 404, description: 'Задача не найдена' })
  findByTaskId(@Query('task_id', ParseUUIDPipe) taskId: string) {
    return this.commentsService.findByTaskId(taskId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить комментарий по ID' })
  @ApiParam({ name: 'id', description: 'UUID комментария' })
  @ApiResponse({ status: 200, description: 'Данные комментария' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.commentsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Редактировать комментарий (только автор комментария)' })
  @ApiParam({ name: 'id', description: 'UUID комментария' })
  @ApiResponse({ status: 200, description: 'Комментарий обновлен' })
  @ApiResponse({ status: 403, description: 'Нет прав на редактирование (не автор)' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateCommentDto: UpdateCommentDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.commentsService.update(id, updateCommentDto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Удалить комментарий (только автор комментария)' })
  @ApiParam({ name: 'id', description: 'UUID комментария' })
  @ApiResponse({ status: 200, description: 'Комментарий удален' })
  @ApiResponse({ status: 403, description: 'Нет прав на удаление (не автор)' })
  @ApiResponse({ status: 404, description: 'Комментарий не найден' })
  remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.commentsService.remove(id, user.id);
  }
}

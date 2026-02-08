import { IsString, IsUUID, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCommentDto {
  @ApiProperty({
    example: '123e4567-e89b-12d3-a456-426614174000',
    description: 'UUID задачи, к которой привязан комментарий',
  })
  @IsUUID()
  taskId: string;

  @ApiProperty({
    example: 'Это мой комментарий к задаче',
    description: 'Текст комментария (1-1000 символов)',
    minLength: 1,
    maxLength: 1000,
  })
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  text: string;
}

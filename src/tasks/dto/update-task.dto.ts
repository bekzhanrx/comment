import { IsString, MaxLength, MinLength, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTaskDto {
  @ApiPropertyOptional({
    example: 'Обновленное описание задачи',
    description: 'Новое описание задачи (1-1000 символов)',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(1000)
  @IsOptional()
  description?: string;
}

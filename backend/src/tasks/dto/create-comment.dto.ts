import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'I have started working on this task.' })
  @IsString()
  @MinLength(1)
  @MaxLength(5000)
  body!: string;
}

import { IsString, IsUUID, IsNotEmpty, MaxLength } from 'class-validator';

export class CreatePostDto {
  @IsUUID()
  @IsNotEmpty()
  bookId: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;
}

export class UpdatePostDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  content: string;
}

export class CreateCommentDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  content: string;
}

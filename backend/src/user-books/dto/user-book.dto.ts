import {
  IsInt,
  IsOptional,
  Min,
  Max,
  IsString,
  IsBoolean,
  IsUUID,
} from 'class-validator';

export class AddBookToShelfDto {
  @IsInt()
  @Min(1)
  @Max(3)
  statusId: number; // 1=want_to_read, 2=currently_reading, 3=read

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsUUID()
  recommendedByUserId?: string;
}

export class UpdateUserBookDto {
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(3)
  statusId?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(5)
  rating?: number;

  @IsOptional()
  @IsString()
  note?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;

  @IsOptional()
  @IsUUID()
  recommendedByUserId?: string;
}

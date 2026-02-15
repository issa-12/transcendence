import { IsOptional, IsString, IsInt, Min, IsArray } from 'class-validator';
import { Type } from 'class-transformer';

export class SearchBooksDto {
  @IsOptional()
  @IsString()
  q?: string; // Search query (title, author, description)

  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  @Type(() => Number)
  genreIds?: number[];

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tags?: string[];

  @IsOptional()
  @IsString()
  author?: string;

  @IsOptional()
  @IsInt()
  @Min(1000)
  @Type(() => Number)
  yearFrom?: number;

  @IsOptional()
  @IsInt()
  @Min(1000)
  @Type(() => Number)
  yearTo?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  page?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Type(() => Number)
  limit?: number;

  @IsOptional()
  @IsString()
  sortBy?: 'title' | 'author' | 'year' | 'rating' | 'created';

  @IsOptional()
  @IsString()
  order?: 'ASC' | 'DESC';
}

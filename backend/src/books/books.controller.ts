import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { SearchBooksDto } from './dto/search-books.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  /**
   * GET /api/books
   * Search and filter books with pagination
   */
  @Get()
  async findAll(@Query() dto: SearchBooksDto) {
    const { books, total } = await this.booksService.findAll(dto);
    const page = dto.page || 1;
    const limit = Math.min(dto.limit || 20, 100);

    return {
      data: books,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * GET /api/books/:id
   * Get a single book by ID
   */
  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.booksService.findOne(id);
  }

  /**
   * POST /api/books
   * Create a new book (admin/seeded data)
   * Protected route - requires authentication
   */
  @Post()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateBookDto) {
    return this.booksService.create(dto);
  }

  /**
   * GET /api/books/meta/genres
   * Get all available genres
   */
  @Get('meta/genres')
  async getGenres() {
    return this.booksService.getAllGenres();
  }

  /**
   * GET /api/books/meta/tags
   * Get popular tags
   */
  @Get('meta/tags')
  async getTags(@Query('limit') limit?: number) {
    return this.booksService.getPopularTags(limit ? parseInt(String(limit)) : 20);
  }
}

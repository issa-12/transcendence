import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import { UserBooksService } from './user-books.service';
import { AddBookToShelfDto, UpdateUserBookDto } from './dto/user-book.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';

@Controller('user-books')
export class UserBooksController {
  constructor(private readonly userBooksService: UserBooksService) {}

  /**
   * GET /api/user-books/meta/statuses
   * Get all reading statuses (public)
   */
  @Get('meta/statuses')
  async getReadingStatuses() {
    return this.userBooksService.getReadingStatuses();
  }

  /**
   * GET /api/user-books/stats/summary
   * Get user's reading statistics
   */
  @Get('stats/summary')
  @UseGuards(JwtAuthGuard)
  async getUserBookStats(@CurrentUser('userId') userId: string) {
    return this.userBooksService.getUserBookStats(userId);
  }

  /**
   * POST /api/user-books/:bookId
   * Add a book to user's library
   */
  @Post(':bookId')
  @UseGuards(JwtAuthGuard)
  async addBookToShelf(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
    @Body() dto: AddBookToShelfDto,
  ) {
    return this.userBooksService.addBookToShelf(userId, bookId, dto);
  }

  /**
   * PUT /api/user-books/:bookId
   * Update book in user's library
   */
  @Put(':bookId')
  @UseGuards(JwtAuthGuard)
  async updateUserBook(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
    @Body() dto: UpdateUserBookDto,
  ) {
    return this.userBooksService.updateUserBook(userId, bookId, dto);
  }

  /**
   * DELETE /api/user-books/:bookId
   * Remove book from user's library
   */
  @Delete(':bookId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeBookFromShelf(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
  ) {
    await this.userBooksService.removeBookFromShelf(userId, bookId);
  }

  /**
   * GET /api/user-books/:bookId
   * Get user's relationship with a specific book
   */
  @Get(':bookId')
  @UseGuards(JwtAuthGuard)
  async getUserBook(
    @CurrentUser('userId') userId: string,
    @Param('bookId') bookId: string,
  ) {
    return this.userBooksService.getUserBook(userId, bookId);
  }

  /**
   * GET /api/user-books
   * Get all books in user's library (optionally filtered by statusId)
   */
  @Get()
  @UseGuards(JwtAuthGuard)
  async getUserBooks(
    @CurrentUser('userId') userId: string,
    @Query('statusId', new ParseIntPipe({ optional: true })) statusId?: number,
  ) {
    return this.userBooksService.getUserBooks(userId, statusId);
  }
}

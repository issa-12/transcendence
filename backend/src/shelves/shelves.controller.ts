import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser } from '../auth/current-user.decorator';
import { User } from '../users/user.entity';
import { ShelvesService } from './shelves.service';
import { CreateShelfDto, UpdateShelfDto, AddBookToShelfDto } from './dto/shelf.dto';

@Controller('shelves')
@UseGuards(JwtAuthGuard)
export class ShelvesController {
  constructor(private readonly shelvesService: ShelvesService) {}

  /**
   * Get all shelves for current user
   */
  @Get()
  async getShelves(@CurrentUser() user: User) {
    return this.shelvesService.getUserShelves(user.userId);
  }

  /**
   * Create a new shelf
   */
  @Post()
  async createShelf(@CurrentUser() user: User, @Body() dto: CreateShelfDto) {
    try {
      return await this.shelvesService.createShelf(user.userId, dto);
    } catch (error: any) {
      // Handle unique constraint violation (duplicate shelf name)
      if (error.code === '23505') {
        throw new HttpException(
          'A shelf with this name already exists',
          HttpStatus.CONFLICT,
        );
      }
      throw error;
    }
  }

  /**
   * Get a specific shelf by ID
   */
  @Get(':shelfId')
  async getShelf(@CurrentUser() user: User, @Param('shelfId') shelfId: string) {
    const shelf = await this.shelvesService.getShelf(shelfId, user.userId);
    if (!shelf) {
      throw new HttpException('Shelf not found', HttpStatus.NOT_FOUND);
    }
    return shelf;
  }

  /**
   * Update a shelf
   */
  @Put(':shelfId')
  async updateShelf(
    @CurrentUser() user: User,
    @Param('shelfId') shelfId: string,
    @Body() dto: UpdateShelfDto,
  ) {
    const shelf = await this.shelvesService.updateShelf(shelfId, user.userId, dto);
    if (!shelf) {
      throw new HttpException('Shelf not found', HttpStatus.NOT_FOUND);
    }
    return shelf;
  }

  /**
   * Delete a shelf
   */
  @Delete(':shelfId')
  async deleteShelf(@CurrentUser() user: User, @Param('shelfId') shelfId: string) {
    const deleted = await this.shelvesService.deleteShelf(shelfId, user.userId);
    if (!deleted) {
      throw new HttpException('Shelf not found', HttpStatus.NOT_FOUND);
    }
    return { message: 'Shelf deleted successfully' };
  }

  /**
   * Get all books in a shelf
   */
  @Get(':shelfId/books')
  async getShelfBooks(@CurrentUser() user: User, @Param('shelfId') shelfId: string) {
    const result = await this.shelvesService.getShelfBooks(shelfId, user.userId);
    if (!result) {
      throw new HttpException('Shelf not found', HttpStatus.NOT_FOUND);
    }
    return result;
  }

  /**
   * Add a book to a shelf
   */
  @Post(':shelfId/books')
  async addBookToShelf(
    @CurrentUser() user: User,
    @Param('shelfId') shelfId: string,
    @Body() dto: AddBookToShelfDto,
  ) {
    const success = await this.shelvesService.addBookToShelf(
      shelfId,
      dto.bookId,
      user.userId,
    );
    if (!success) {
      throw new HttpException('Shelf or book not found', HttpStatus.NOT_FOUND);
    }
    return { message: 'Book added to shelf successfully' };
  }

  /**
   * Remove a book from a shelf
   */
  @Delete(':shelfId/books/:bookId')
  async removeBookFromShelf(
    @CurrentUser() user: User,
    @Param('shelfId') shelfId: string,
    @Param('bookId') bookId: string,
  ) {
    const success = await this.shelvesService.removeBookFromShelf(
      shelfId,
      bookId,
      user.userId,
    );
    if (!success) {
      throw new HttpException('Shelf or book not found', HttpStatus.NOT_FOUND);
    }
    return { message: 'Book removed from shelf successfully' };
  }
}

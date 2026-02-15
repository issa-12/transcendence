import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserBook } from './user-book.entity';
import { ReadingStatus } from './reading-status.entity';
import { AddBookToShelfDto, UpdateUserBookDto } from './dto/user-book.dto';
import { BooksService } from '../books/books.service';

@Injectable()
export class UserBooksService {
  constructor(
    @InjectRepository(UserBook)
    private readonly userBooksRepo: Repository<UserBook>,
    @InjectRepository(ReadingStatus)
    private readonly readingStatusRepo: Repository<ReadingStatus>,
    private readonly booksService: BooksService,
  ) {}

  async addBookToShelf(
    userId: string,
    bookId: string,
    dto: AddBookToShelfDto,
  ): Promise<UserBook> {
    // Check if book exists
    await this.booksService.findOne(bookId);

    // Check if user already has this book
    const existing = await this.userBooksRepo.findOne({
      where: { userId, bookId },
    });

    if (existing) {
      throw new ConflictException('Book already in your library');
    }

    const userBook = new UserBook();
    userBook.userId = userId;
    userBook.bookId = bookId;
    userBook.statusId = dto.statusId;
    userBook.rating = dto.rating ?? null;
    userBook.note = dto.note ?? null;
    userBook.isPublic = dto.isPublic ?? true;
    userBook.recommendedByUserId = dto.recommendedByUserId ?? null;
    
    // Set readAt if status is "read" (statusId = 3)
    if (dto.statusId === 3) {
      userBook.readAt = new Date();
    }

    return this.userBooksRepo.save(userBook);
  }

  async updateUserBook(
    userId: string,
    bookId: string,
    dto: UpdateUserBookDto,
  ): Promise<UserBook> {
    const userBook = await this.userBooksRepo.findOne({
      where: { userId, bookId },
    });

    if (!userBook) {
      throw new NotFoundException('Book not found in your library');
    }

    // Update fields
    if (dto.statusId !== undefined) {
      userBook.statusId = dto.statusId;
      // If marking as read, set readAt
      if (dto.statusId === 3 && !userBook.readAt) {
        userBook.readAt = new Date();
      }
    }
    if (dto.rating !== undefined) userBook.rating = dto.rating;
    if (dto.note !== undefined) userBook.note = dto.note;
    if (dto.isPublic !== undefined) userBook.isPublic = dto.isPublic;
    if (dto.recommendedByUserId !== undefined) {
      userBook.recommendedByUserId = dto.recommendedByUserId;
    }

    return this.userBooksRepo.save(userBook);
  }

  async removeBookFromShelf(userId: string, bookId: string): Promise<void> {
    const result = await this.userBooksRepo.delete({ userId, bookId });
    if (result.affected === 0) {
      throw new NotFoundException('Book not found in your library');
    }
  }

  async getUserBook(userId: string, bookId: string): Promise<UserBook | null> {
    return this.userBooksRepo.findOne({
      where: { userId, bookId },
      relations: ['book', 'book.genres', 'book.tags'],
    });
  }

  async getUserBooks(userId: string, statusId?: number): Promise<UserBook[]> {
    const query = this.userBooksRepo
      .createQueryBuilder('userBook')
      .leftJoinAndSelect('userBook.book', 'book')
      .leftJoinAndSelect('book.genres', 'genre')
      .leftJoinAndSelect('book.tags', 'tag')
      .where('userBook.userId = :userId', { userId });

    if (statusId) {
      query.andWhere('userBook.statusId = :statusId', { statusId });
    }

    query.orderBy('userBook.addedAt', 'DESC');

    return query.getMany();
  }

  async getUserBookStats(userId: string) {
    const books = await this.userBooksRepo.find({ where: { userId } });

    const stats = {
      totalBooks: books.length,
      wantToRead: books.filter((b) => b.statusId === 1).length,
      currentlyReading: books.filter((b) => b.statusId === 2).length,
      read: books.filter((b) => b.statusId === 3).length,
      booksWithRatings: books.filter((b) => b.rating).length,
      averageRating: 0,
      booksWithNotes: books.filter((b) => b.note).length,
    };

    const ratingsSum = books.reduce((sum, b) => sum + (b.rating || 0), 0);
    stats.averageRating =
      stats.booksWithRatings > 0
        ? Number((ratingsSum / stats.booksWithRatings).toFixed(2))
        : 0;

    return stats;
  }

  async getReadingStatuses(): Promise<ReadingStatus[]> {
    return this.readingStatusRepo.find();
  }
}

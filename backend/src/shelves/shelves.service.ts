import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shelf } from './shelf.entity';
import { ShelfBook } from './shelf-book.entity';
import { Book } from '../books/book.entity';
import { CreateShelfDto, UpdateShelfDto } from './dto/shelf.dto';

@Injectable()
export class ShelvesService {
  constructor(
    @InjectRepository(Shelf)
    private shelvesRepo: Repository<Shelf>,
    @InjectRepository(ShelfBook)
    private shelfBooksRepo: Repository<ShelfBook>,
    @InjectRepository(Book)
    private booksRepo: Repository<Book>,
  ) {}

  /**
   * Get all shelves for a user
   */
  async getUserShelves(userId: string): Promise<Shelf[]> {
    return this.shelvesRepo.find({
      where: { userId },
      order: { createdAt: 'ASC' },
    });
  }

  /**
   * Get a single shelf by ID
   */
  async getShelf(shelfId: string, userId: string): Promise<Shelf | null> {
    return this.shelvesRepo.findOne({
      where: { shelfId, userId },
    });
  }

  /**
   * Create a new shelf
   */
  async createShelf(userId: string, dto: CreateShelfDto): Promise<Shelf> {
    const shelf = this.shelvesRepo.create({
      userId,
      name: dto.name,
      isPublic: dto.isPublic ?? true,
    });
    return this.shelvesRepo.save(shelf);
  }

  /**
   * Update a shelf
   */
  async updateShelf(
    shelfId: string,
    userId: string,
    dto: UpdateShelfDto,
  ): Promise<Shelf | null> {
    const shelf = await this.getShelf(shelfId, userId);
    if (!shelf) return null;

    if (dto.name) shelf.name = dto.name;
    if (dto.isPublic !== undefined) shelf.isPublic = dto.isPublic;

    return this.shelvesRepo.save(shelf);
  }

  /**
   * Delete a shelf
   */
  async deleteShelf(shelfId: string, userId: string): Promise<boolean> {
    const result = await this.shelvesRepo.delete({ shelfId, userId });
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * Get all books in a shelf with full book details
   */
  async getShelfBooks(shelfId: string, userId: string) {
    // First verify the shelf belongs to the user
    const shelf = await this.getShelf(shelfId, userId);
    if (!shelf) return null;

    const shelfBooks = await this.shelfBooksRepo
      .createQueryBuilder('sb')
      .leftJoinAndSelect('sb.book', 'book')
      .leftJoinAndSelect('book.genres', 'genres')
      .leftJoinAndSelect('book.tags', 'tags')
      .where('sb.shelf_id = :shelfId', { shelfId })
      .orderBy('sb.added_at', 'DESC')
      .getMany();

    return {
      shelf,
      books: shelfBooks.map((sb) => ({
        ...sb.book,
        addedToShelfAt: sb.addedAt,
      })),
    };
  }

  /**
   * Add a book to a shelf
   */
  async addBookToShelf(
    shelfId: string,
    bookId: string,
    userId: string,
  ): Promise<boolean> {
    // Verify shelf belongs to user
    const shelf = await this.getShelf(shelfId, userId);
    if (!shelf) return false;

    // Verify book exists
    const book = await this.booksRepo.findOne({ where: { bookId } });
    if (!book) return false;

    // Check if already in shelf
    const existing = await this.shelfBooksRepo.findOne({
      where: { shelfId, bookId },
    });
    if (existing) return true; // Already there

    // Add to shelf
    const shelfBook = this.shelfBooksRepo.create({ shelfId, bookId });
    await this.shelfBooksRepo.save(shelfBook);
    return true;
  }

  /**
   * Remove a book from a shelf
   */
  async removeBookFromShelf(
    shelfId: string,
    bookId: string,
    userId: string,
  ): Promise<boolean> {
    // Verify shelf belongs to user
    const shelf = await this.getShelf(shelfId, userId);
    if (!shelf) return false;

    const result = await this.shelfBooksRepo.delete({ shelfId, bookId });
    return result.affected ? result.affected > 0 : false;
  }

  /**
   * Get shelf count for a user
   */
  async getShelfCount(userId: string): Promise<number> {
    return this.shelvesRepo.count({ where: { userId } });
  }
}

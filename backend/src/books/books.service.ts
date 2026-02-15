import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In, Like, Between } from 'typeorm';
import { Book } from './book.entity';
import { Genre } from './genre.entity';
import { Tag } from './tag.entity';
import { CreateBookDto } from './dto/create-book.dto';
import { SearchBooksDto } from './dto/search-books.dto';

@Injectable()
export class BooksService {
  constructor(
    @InjectRepository(Book)
    private readonly booksRepo: Repository<Book>,
    @InjectRepository(Genre)
    private readonly genresRepo: Repository<Genre>,
    @InjectRepository(Tag)
    private readonly tagsRepo: Repository<Tag>,
  ) {}

  async create(dto: CreateBookDto): Promise<Book> {
    const book = this.booksRepo.create({
      title: dto.title,
      authorName: dto.authorName,
      isbn: dto.isbn,
      description: dto.description,
      coverImageUrl: dto.coverImageUrl,
      publishDate: dto.publishDate ? new Date(dto.publishDate) : undefined,
      pageCount: dto.pageCount,
      languageId: dto.languageId,
    });

    // Attach genres
    if (dto.genreIds?.length) {
      book.genres = await this.genresRepo.find({
        where: { genreId: In(dto.genreIds) },
      });
    }

    // Attach or create tags
    if (dto.tags?.length) {
      book.tags = await this.findOrCreateTags(dto.tags);
    }

    return this.booksRepo.save(book);
  }

  async findAll(dto: SearchBooksDto): Promise<{ books: Book[]; total: number }> {
    const page = dto.page || 1;
    const limit = Math.min(dto.limit || 20, 100);
    const skip = (page - 1) * limit;

    const qb = this.booksRepo
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.genres', 'genre')
      .leftJoinAndSelect('book.tags', 'tag');

    // Search query (title, author, description)
    if (dto.q) {
      qb.andWhere(
        '(book.title ILIKE :q OR book.authorName ILIKE :q OR book.description ILIKE :q)',
        { q: `%${dto.q}%` },
      );
    }

    // Filter by author
    if (dto.author) {
      qb.andWhere('book.authorName ILIKE :author', { author: `%${dto.author}%` });
    }

    // Filter by genres
    if (dto.genreIds?.length) {
      qb.andWhere('genre.genre_id IN (:...genreIds)', { genreIds: dto.genreIds });
    }

    // Filter by tags
    if (dto.tags?.length) {
      qb.andWhere('tag.tag_name IN (:...tags)', { tags: dto.tags });
    }

    // Filter by publication year range
    if (dto.yearFrom) {
      qb.andWhere('EXTRACT(YEAR FROM book.publishDate) >= :yearFrom', { yearFrom: dto.yearFrom });
    }
    if (dto.yearTo) {
      qb.andWhere('EXTRACT(YEAR FROM book.publishDate) <= :yearTo', { yearTo: dto.yearTo });
    }

    // Sorting
    const sortBy = dto.sortBy || 'created';
    const order = dto.order || 'DESC';
    const sortField: Record<string, string> = {
      title: 'book.title',
      author: 'book.authorName',
      year: 'book.publishDate',
      created: 'book.createdAt',
    };
    qb.orderBy(sortField[sortBy] || 'book.createdAt', order);

    // Pagination
    qb.skip(skip).take(limit);

    const [books, total] = await qb.getManyAndCount();

    return { books, total };
  }

  async findOne(id: string): Promise<Book> {
    const book = await this.booksRepo.findOne({
      where: { bookId: id },
      relations: ['genres', 'tags'],
    });

    if (!book) {
      throw new NotFoundException(`Book with ID ${id} not found`);
    }

    return book;
  }

  async findByIds(ids: string[]): Promise<Book[]> {
    return this.booksRepo.find({
      where: { bookId: In(ids) },
      relations: ['genres', 'tags'],
    });
  }

  async getAllGenres(): Promise<Genre[]> {
    return this.genresRepo.find({ order: { genreName: 'ASC' } });
  }

  async getPopularTags(limit = 20): Promise<Tag[]> {
    return this.tagsRepo.find({
      order: { useCount: 'DESC' },
      take: limit,
    });
  }

  /**
   * Find or create tags by name
   */
  private async findOrCreateTags(tagNames: string[]): Promise<Tag[]> {
    const tags: Tag[] = [];

    for (const name of tagNames) {
      const normalized = name.trim().toLowerCase();
      if (!normalized) continue;

      let tag = await this.tagsRepo.findOne({ where: { tagName: normalized } });

      if (!tag) {
        tag = this.tagsRepo.create({ tagName: normalized, useCount: 0 });
        tag = await this.tagsRepo.save(tag);
      }

      // Increment use count
      tag.useCount += 1;
      await this.tagsRepo.save(tag);

      tags.push(tag);
    }

    return tags;
  }
}

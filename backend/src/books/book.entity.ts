import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import { Genre } from './genre.entity';
import { Tag } from './tag.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn('uuid', { name: 'book_id' })
  bookId: string;

  @Column({ type: 'varchar', length: 500 })
  title: string;

  @Column({ type: 'varchar', length: 255, name: 'author_name' })
  authorName: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'varchar', length: 20, nullable: true, unique: true })
  isbn: string | null;

  @Column({ type: 'integer', nullable: true, name: 'page_count' })
  pageCount: number | null;

  @Column({ type: 'date', nullable: true, name: 'publish_date' })
  publishDate: Date | null;

  @Column({ type: 'varchar', length: 500, nullable: true, name: 'cover_image_url' })
  coverImageUrl: string | null;

  @Column({ type: 'integer', nullable: true, name: 'language_id' })
  languageId: number | null;

  @Column({ type: 'integer', default: 0, name: 'total_readers' })
  totalReaders: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', nullable: true })
  updatedAt: Date | null;

  @ManyToMany(() => Genre)
  @JoinTable({
    name: 'book_genres',
    joinColumn: { name: 'book_id', referencedColumnName: 'bookId' },
    inverseJoinColumn: { name: 'genre_id', referencedColumnName: 'genreId' },
  })
  genres: Genre[];

  @ManyToMany(() => Tag)
  @JoinTable({
    name: 'book_tags',
    joinColumn: { name: 'book_id', referencedColumnName: 'bookId' },
    inverseJoinColumn: { name: 'tag_id', referencedColumnName: 'tagId' },
  })
  tags: Tag[];
}

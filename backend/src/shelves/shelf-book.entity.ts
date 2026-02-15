import {
  Entity,
  PrimaryColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Shelf } from './shelf.entity';
import { Book } from '../books/book.entity';

@Entity('shelf_books')
export class ShelfBook {
  @PrimaryColumn({ type: 'uuid', name: 'shelf_id' })
  shelfId: string;

  @PrimaryColumn({ type: 'uuid', name: 'book_id' })
  bookId: string;

  @Column({ type: 'timestamp', name: 'added_at', default: () => 'NOW()' })
  addedAt: Date;

  @ManyToOne(() => Shelf)
  @JoinColumn({ name: 'shelf_id' })
  shelf: Shelf;

  @ManyToOne(() => Book)
  @JoinColumn({ name: 'book_id' })
  book: Book;
}

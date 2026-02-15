import { Book } from './book.model';

export interface Shelf {
  shelfId: string;
  userId: string;
  name: string;
  isPublic: boolean;
  createdAt: string;
}

export interface ShelfWithBooks {
  shelf: Shelf;
  books: (Book & { addedToShelfAt: string })[];
}

export interface CreateShelfDto {
  name: string;
  isPublic?: boolean;
}

export interface UpdateShelfDto {
  name?: string;
  isPublic?: boolean;
}

export interface AddBookToShelfDto {
  bookId: string;
}

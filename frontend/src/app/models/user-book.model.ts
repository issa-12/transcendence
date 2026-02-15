export interface UserBook {
  userBookId: string;
  userId: string;
  bookId: string;
  statusId: number;
  rating: number | null;
  note: string | null;
  isPublic: boolean;
  recommendedByUserId: string | null;
  addedAt: string;
  readAt: string | null;
  updatedAt: string | null;
  book?: any; // Will be populated with Book type
}

export interface ReadingStatus {
  statusId: number;
  statusName: string;
}

export interface UserBookStats {
  totalBooks: number;
  wantToRead: number;
  currentlyReading: number;
  read: number;
  booksWithRatings: number;
  averageRating: number;
  booksWithNotes: number;
}

export interface AddBookToShelfDto {
  statusId: number;
  rating?: number;
  note?: string;
  isPublic?: boolean;
  recommendedByUserId?: string;
}

export interface UpdateUserBookDto {
  statusId?: number;
  rating?: number;
  note?: string;
  isPublic?: boolean;
  recommendedByUserId?: string;
}

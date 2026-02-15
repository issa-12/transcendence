export interface Book {
  bookId: string;
  title: string;
  authorName: string;
  description: string;
  isbn?: string;
  pageCount?: number;
  publishDate?: string;
  coverImageUrl?: string;
  languageId: number;
  totalReaders: number;
  createdAt: string;
  updatedAt?: string;
  genres?: Genre[];
  tags?: Tag[];
}

export interface Genre {
  genreId: number;
  genreName: string;
  description?: string;
}

export interface Tag {
  tagId: number;
  tagName: string;
  useCount: number;
  createdAt: string;
}

export interface BooksResponse {
  data: Book[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SearchBooksParams {
  page?: number;
  limit?: number;
  q?: string;
  author?: string;
  genreIds?: number[];
  tags?: string[];
  yearFrom?: number;
  yearTo?: number;
  sortBy?: 'title' | 'author' | 'year' | 'created';
  order?: 'ASC' | 'DESC';
}

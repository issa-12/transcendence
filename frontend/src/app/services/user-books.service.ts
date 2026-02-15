import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  UserBook,
  ReadingStatus,
  UserBookStats,
  AddBookToShelfDto,
  UpdateUserBookDto,
} from '../models/user-book.model';

@Injectable({
  providedIn: 'root',
})
export class UserBooksService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/user-books';

  getReadingStatuses(): Observable<ReadingStatus[]> {
    return this.http.get<ReadingStatus[]>(`${this.apiUrl}/meta/statuses`);
  }

  addBookToShelf(
    bookId: string,
    dto: AddBookToShelfDto
  ): Observable<UserBook> {
    return this.http.post<UserBook>(`${this.apiUrl}/${bookId}`, dto);
  }

  updateUserBook(
    bookId: string,
    dto: UpdateUserBookDto
  ): Observable<UserBook> {
    return this.http.put<UserBook>(`${this.apiUrl}/${bookId}`, dto);
  }

  removeBookFromShelf(bookId: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${bookId}`);
  }

  getUserBook(bookId: string): Observable<UserBook | null> {
    return this.http.get<UserBook | null>(`${this.apiUrl}/${bookId}`);
  }

  getUserBooks(statusId?: number): Observable<UserBook[]> {
    const url = statusId
      ? `${this.apiUrl}?statusId=${statusId}`
      : this.apiUrl;
    return this.http.get<UserBook[]>(url);
  }

  getUserBookStats(): Observable<UserBookStats> {
    return this.http.get<UserBookStats>(`${this.apiUrl}/stats/summary`);
  }
}

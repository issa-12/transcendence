import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Shelf, ShelfWithBooks, CreateShelfDto, UpdateShelfDto, AddBookToShelfDto } from '../models/shelf.model';

@Injectable({
  providedIn: 'root'
})
export class ShelvesService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/shelves';

  getShelves(): Observable<Shelf[]> {
    return this.http.get<Shelf[]>(this.apiUrl);
  }

  getShelf(shelfId: string): Observable<Shelf> {
    return this.http.get<Shelf>(`${this.apiUrl}/${shelfId}`);
  }

  createShelf(dto: CreateShelfDto): Observable<Shelf> {
    return this.http.post<Shelf>(this.apiUrl, dto);
  }

  updateShelf(shelfId: string, dto: UpdateShelfDto): Observable<Shelf> {
    return this.http.put<Shelf>(`${this.apiUrl}/${shelfId}`, dto);
  }

  deleteShelf(shelfId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${shelfId}`);
  }

  getShelfBooks(shelfId: string): Observable<ShelfWithBooks> {
    return this.http.get<ShelfWithBooks>(`${this.apiUrl}/${shelfId}/books`);
  }

  addBookToShelf(shelfId: string, dto: AddBookToShelfDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.apiUrl}/${shelfId}/books`, dto);
  }

  removeBookFromShelf(shelfId: string, bookId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/${shelfId}/books/${bookId}`);
  }
}

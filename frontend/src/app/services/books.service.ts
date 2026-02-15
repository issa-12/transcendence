import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Book, BooksResponse, SearchBooksParams } from '../models/book.model';

@Injectable({
  providedIn: 'root'
})
export class BooksService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:3000/api/books';

  searchBooks(params: SearchBooksParams = {}): Observable<BooksResponse> {
    let httpParams = new HttpParams();
    
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.q) httpParams = httpParams.set('q', params.q);
    if (params.author) httpParams = httpParams.set('author', params.author);
    if (params.genreIds?.length) {
      params.genreIds.forEach(id => {
        httpParams = httpParams.append('genreIds', id.toString());
      });
    }
    if (params.tags?.length) {
      params.tags.forEach(tag => {
        httpParams = httpParams.append('tags', tag);
      });
    }
    if (params.yearFrom) httpParams = httpParams.set('yearFrom', params.yearFrom.toString());
    if (params.yearTo) httpParams = httpParams.set('yearTo', params.yearTo.toString());
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.order) httpParams = httpParams.set('order', params.order);

    return this.http.get<BooksResponse>(this.apiUrl, { params: httpParams });
  }

  getBook(id: string): Observable<Book> {
    return this.http.get<Book>(`${this.apiUrl}/${id}`);
  }
}

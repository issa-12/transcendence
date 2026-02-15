import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { UserBooksService } from '../../services/user-books.service';
import { AuthService } from '../../services/auth.service';
import { UserBook, ReadingStatus, UserBookStats } from '../../models/user-book.model';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './library.html',
  styleUrls: ['./library.css']
})
export class LibraryComponent implements OnInit {
  userBooks = signal<UserBook[]>([]);
  readingStatuses = signal<ReadingStatus[]>([]);
  stats = signal<UserBookStats | null>(null);
  loading = signal(true);
  error = signal<string | null>(null);
  
  selectedStatusFilter = signal<number | null>(null);
  searchQuery = signal('');
  
  // Computed filtered books
  filteredBooks = computed(() => {
    let books = this.userBooks();
    
    // Filter by status
    if (this.selectedStatusFilter() !== null) {
      books = books.filter((b: UserBook) => b.statusId === this.selectedStatusFilter());
    }
    
    // Filter by search query
    const query = this.searchQuery().toLowerCase();
    if (query) {
      books = books.filter((b: UserBook) => 
        b.book.title.toLowerCase().includes(query) ||
        b.book.authorName.toLowerCase().includes(query)
      );
    }
    
    return books;
  });
  
  // Book counts by status
  bookCounts = computed(() => {
    const books = this.userBooks();
    return {
      all: books.length,
      read: books.filter((b: UserBook) => b.statusId === 1).length,
      currentlyReading: books.filter((b: UserBook) => b.statusId === 2).length,
      wantToRead: books.filter((b: UserBook) => b.statusId === 3).length,
    };
  });

  constructor(
    private userBooksService: UserBooksService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    if (!this.authService.isAuthenticated()) {
      this.error.set('Please login to view your library');
      this.loading.set(false);
      return;
    }
    
    this.loadLibrary();
    this.loadReadingStatuses();
    this.loadStats();
  }

  loadLibrary() {
    this.loading.set(true);
    this.error.set(null);
    
    this.userBooksService.getUserBooks().subscribe({
      next: (books: UserBook[]) => {
        this.userBooks.set(books);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load your library');
        this.loading.set(false);
        console.error('Error loading library:', err);
      }
    });
  }

  loadReadingStatuses() {
    this.userBooksService.getReadingStatuses().subscribe({
      next: (statuses: ReadingStatus[]) => this.readingStatuses.set(statuses),
      error: (err: any) => console.error('Error loading statuses:', err)
    });
  }

  loadStats() {
    this.userBooksService.getUserBookStats().subscribe({
      next: (stats: UserBookStats) => this.stats.set(stats),
      error: (err: any) => console.error('Error loading stats:', err)
    });
  }

  setStatusFilter(statusId: number | null) {
    this.selectedStatusFilter.set(statusId);
  }

  updateBookStatus(bookId: string, statusId: number) {
    this.userBooksService.updateUserBook(bookId, { statusId }).subscribe({
      next: (updatedBook: UserBook) => {
        // Update the book in the list
        this.userBooks.update((books: UserBook[]) => 
          books.map((b: UserBook) => b.book.bookId === bookId ? updatedBook : b)
        );
        this.loadStats(); // Refresh stats
      },
      error: (err: any) => {
        console.error('Error updating book:', err);
        alert('Failed to update book status');
      }
    });
  }

  updateBookRating(bookId: string, rating: number) {
    this.userBooksService.updateUserBook(bookId, { rating }).subscribe({
      next: (updatedBook: UserBook) => {
        this.userBooks.update((books: UserBook[]) => 
          books.map((b: UserBook) => b.book.bookId === bookId ? updatedBook : b)
        );
        this.loadStats(); // Refresh stats
      },
      error: (err: any) => {
        console.error('Error updating rating:', err);
        alert('Failed to update rating');
      }
    });
  }

  removeBook(bookId: string) {
    if (!confirm('Remove this book from your library?')) return;
    
    this.userBooksService.removeBookFromShelf(bookId).subscribe({
      next: () => {
        this.userBooks.update((books: UserBook[]) => books.filter((b: UserBook) => b.book.bookId !== bookId));
        this.loadStats(); // Refresh stats
      },
      error: (err: any) => {
        console.error('Error removing book:', err);
        alert('Failed to remove book');
      }
    });
  }

  getStatusName(statusId: number): string {
    const status = this.readingStatuses().find((s: ReadingStatus) => s.statusId === statusId);
    return status?.statusName.replace('_', ' ') || '';
  }

  formatDate(date?: string): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

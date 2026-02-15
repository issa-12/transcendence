import { Component, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BooksService } from '../../services/books.service';
import { Book, SearchBooksParams } from '../../models/book.model';

@Component({
  selector: 'app-books',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './books.html',
  styleUrls: ['./books.css']
})
export class BooksComponent implements OnInit {
  books = signal<Book[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);
  
  // Pagination & meta
  currentPage = signal(1);
  totalPages = signal(1);
  totalBooks = signal(0);
  
  // Search & filters
  searchQuery = signal('');
  selectedSort = signal<'title' | 'author' | 'year' | 'created'>('created');
  selectedOrder = signal<'ASC' | 'DESC'>('DESC');
  
  constructor(private booksService: BooksService) {}

  ngOnInit() {
    this.loadBooks();
  }

  loadBooks() {
    this.loading.set(true);
    this.error.set(null);

    const params: SearchBooksParams = {
      page: this.currentPage(),
      limit: 12,
      q: this.searchQuery() || undefined,
      sortBy: this.selectedSort(),
      order: this.selectedOrder(),
    };

    this.booksService.searchBooks(params).subscribe({
      next: (response) => {
        this.books.set(response.data);
        this.totalPages.set(response.meta.totalPages);
        this.totalBooks.set(response.meta.total);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load books. Please try again.');
        this.loading.set(false);
        console.error('Error loading books:', err);
      }
    });
  }

  onSearch() {
    this.currentPage.set(1);
    this.loadBooks();
  }

  onSortChange() {
    this.loadBooks();
  }

  onOrderToggle() {
    this.selectedOrder.set(this.selectedOrder() === 'ASC' ? 'DESC' : 'ASC');
    this.loadBooks();
  }

  nextPage() {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update(p => p + 1);
      this.loadBooks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  prevPage() {
    if (this.currentPage() > 1) {
      this.currentPage.update(p => p - 1);
      this.loadBooks();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  goToPage(page: number) {
    this.currentPage.set(page);
    this.loadBooks();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];
    
    // Show max 7 page numbers
    if (total <= 7) {
      for (let i = 1; i <= total; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);
      
      if (current > 3) {
        pages.push(-1); // Ellipsis
      }
      
      // Show current page and neighbors
      for (let i = Math.max(2, current - 1); i <= Math.min(total - 1, current + 1); i++) {
        pages.push(i);
      }
      
      if (current < total - 2) {
        pages.push(-1); // Ellipsis
      }
      
      // Always show last page
      pages.push(total);
    }
    
    return pages;
  }

  getPublishYear(date?: string): string {
    if (!date) return 'Unknown';
    return new Date(date).getFullYear().toString();
  }
}

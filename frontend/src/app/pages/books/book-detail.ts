import { Component, OnInit, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { BooksService } from '../../services/books.service';
import { UserBooksService } from '../../services/user-books.service';
import { ShelvesService } from '../../services/shelves.service';
import { AuthService } from '../../services/auth.service';
import { Book } from '../../models/book.model';
import { UserBook, ReadingStatus } from '../../models/user-book.model';
import { Shelf } from '../../models/shelf.model';

@Component({
  selector: 'app-book-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './book-detail.html',
  styleUrls: ['./book-detail.css']
})
export class BookDetailComponent implements OnInit {
  book = signal<Book | null>(null);
  userBook = signal<UserBook | null>(null);
  readingStatuses = signal<ReadingStatus[]>([]);
  shelves = signal<Shelf[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Add to shelf modal
  showAddModal = signal(false);
  selectedStatusId = signal(2); // Default: currently_reading
  selectedRating = signal<number | null>(null);
  reviewNote = signal('');
  addingBook = signal(false);
  
  // Custom shelves modal
  showShelvesModal = signal(false);
  selectedShelves = signal<Set<string>>(new Set());
  loadingShelves = signal(false);

  authService = inject(AuthService);
  
  constructor(
    private route: ActivatedRoute,
    private booksService: BooksService,
    private userBooksService: UserBooksService,
    private shelvesService: ShelvesService
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadBook(id);
      this.loadReadingStatuses();
      
      // Load user's relationship with this book if logged in
      if (this.authService.isAuthenticated()) {
        this.loadUserBook(id);
        this.loadUserShelves();
      }
    }
  }

  loadBook(id: string) {
    this.loading.set(true);
    this.error.set(null);

    this.booksService.getBook(id).subscribe({
      next: (book: Book) => {
        this.book.set(book);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load book details. Please try again.');
        this.loading.set(false);
        console.error('Error loading book:', err);
      }
    });
  }

  loadReadingStatuses() {
    this.userBooksService.getReadingStatuses().subscribe({
      next: (statuses: ReadingStatus[]) => this.readingStatuses.set(statuses),
      error: (err: any) => console.error('Error loading statuses:', err)
    });
  }

  loadUserBook(bookId: string) {
    this.userBooksService.getUserBook(bookId).subscribe({
      next: (userBook: UserBook | null) => {
        this.userBook.set(userBook);
        if (userBook) {
          this.selectedStatusId.set(userBook.statusId);
          this.selectedRating.set(userBook.rating);
          this.reviewNote.set(userBook.note || '');
        }
      },
      error: (err: any) => {
        // Book not in library yet, that's fine
        console.log('Book not in user library');
      }
    });
  }

  openAddModal() {
    this.showAddModal.set(true);
  }

  closeAddModal() {
    this.showAddModal.set(false);
  }

  addToShelf() {
    const bookId = this.book()?.bookId;
    if (!bookId) return;

    this.addingBook.set(true);

    const dto = {
      statusId: this.selectedStatusId(),
      rating: this.selectedRating() || undefined,
      note: this.reviewNote() || undefined,
    };

    this.userBooksService.addBookToShelf(bookId, dto).subscribe({
      next: (userBook: UserBook) => {
        this.userBook.set(userBook);
        this.addingBook.set(false);
        this.closeAddModal();
      },
      error: (err: any) => {
        console.error('Error adding book:', err);
        this.addingBook.set(false);
        alert('Failed to add book to library');
      }
    });
  }

  updateBook() {
    const bookId = this.book()?.bookId;
    if (!bookId) return;

    this.addingBook.set(true);

    const dto = {
      statusId: this.selectedStatusId(),
      rating: this.selectedRating() || undefined,
      note: this.reviewNote() || undefined,
    };

    this.userBooksService.updateUserBook(bookId, dto).subscribe({
      next: (userBook: UserBook) => {
        this.userBook.set(userBook);
        this.addingBook.set(false);
        this.closeAddModal();
      },
      error: (err: any) => {
        console.error('Error updating book:', err);
        this.addingBook.set(false);
        alert('Failed to update book');
      }
    });
  }

  removeFromShelf() {
    const bookId = this.book()?.bookId;
    if (!bookId || !confirm('Remove this book from your library?')) return;

    this.userBooksService.removeBookFromShelf(bookId).subscribe({
      next: () => {
        this.userBook.set(null);
        this.selectedRating.set(null);
        this.reviewNote.set('');
      },
      error: (err: any) => {
        console.error('Error removing book:', err);
        alert('Failed to remove book');
      }
    });
  }

  setRating(rating: number) {
    this.selectedRating.set(rating);
  }

  getStatusName(statusId: number): string {
    const status = this.readingStatuses().find((s: ReadingStatus) => s.statusId === statusId);
    return status?.statusName.replace('_', ' ') || '';
  }

  getPublishYear(date?: string): string {
    if (!date) return 'Unknown';
    return new Date(date).getFullYear().toString();
  }

  formatDate(date?: string): string {
    if (!date) return 'Unknown';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  // Custom Shelves Methods
  loadUserShelves() {
    this.shelvesService.getShelves().subscribe({
      next: (shelves: Shelf[]) => {
        this.shelves.set(shelves);
      },
      error: (err: any) => console.error('Error loading shelves:', err)
    });
  }
  
  openShelvesModal() {
    this.showShelvesModal.set(true);
  }
  
  closeShelvesModal() {
    this.showShelvesModal.set(false);
  }
  
  toggleShelf(shelfId: string) {
    const selected = new Set(this.selectedShelves());
    if (selected.has(shelfId)) {
      selected.delete(shelfId);
    } else {
      selected.add(shelfId);
    }
    this.selectedShelves.set(selected);
  }
  
  isShelfSelected(shelfId: string): boolean {
    return this.selectedShelves().has(shelfId);
  }
  
  saveToShelves() {
    const bookId = this.book()?.bookId;
    if (!bookId) return;
    
    this.loadingShelves.set(true);
    const selectedIds: string[] = Array.from(this.selectedShelves());
    
    // Add book to all selected shelves
    const requests = selectedIds.map((shelfId) =>
      this.shelvesService.addBookToShelf(shelfId, { bookId })
    );
    
    // Simple sequential processing
    let completed = 0;
    requests.forEach((req) => {
      req.subscribe({
        next: () => {
          completed++;
          if (completed === requests.length) {
            this.loadingShelves.set(false);
            this.closeShelvesModal();
            alert(`Book added to ${completed} shelf(s)`);
          }
        },
        error: (err: any) => {
          console.error('Error adding book to shelf:', err);
          completed++;
          if (completed === requests.length) {
            this.loadingShelves.set(false);
          }
        }
      });
    });
    
    if (requests.length === 0) {
      this.loadingShelves.set(false);
      this.closeShelvesModal();
    }
  }
}

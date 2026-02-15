import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ShelvesService } from '../../services/shelves.service';
import { AuthService } from '../../services/auth.service';
import { Shelf, ShelfWithBooks } from '../../models/shelf.model';
import { Book } from '../../models/book.model';

@Component({
  selector: 'app-shelf-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './shelf-detail.html',
  styleUrls: ['./shelf-detail.css']
})
export class ShelfDetailComponent implements OnInit {
  shelf = signal<Shelf | null>(null);
  books = signal<(Book & { addedToShelfAt: string })[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  shelfId = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private shelvesService: ShelvesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    const shelfId = this.route.snapshot.paramMap.get('shelfId');
    if (shelfId) {
      this.shelfId.set(shelfId);
      this.loadShelf(shelfId);
    }
  }

  loadShelf(shelfId: string) {
    this.loading.set(true);
    this.error.set(null);
    
    this.shelvesService.getShelfBooks(shelfId).subscribe({
      next: (data: ShelfWithBooks) => {
        this.shelf.set(data.shelf);
        this.books.set(data.books);
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load shelf');
        this.loading.set(false);
        console.error('Error loading shelf:', err);
      }
    });
  }

  removeBook(bookId: string) {
    const shelfId = this.shelfId();
    if (!shelfId || !confirm('Remove this book from the shelf?')) return;

    this.shelvesService.removeBookFromShelf(shelfId, bookId).subscribe({
      next: () => {
        this.books.update((books: (Book & { addedToShelfAt: string })[]) =>
          books.filter((b: Book & { addedToShelfAt: string }) => b.bookId !== bookId)
        );
      },
      error: (err: any) => {
        alert('Failed to remove book');
        console.error('Error removing book:', err);
      }
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}

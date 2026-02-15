import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ShelvesService } from '../../services/shelves.service';
import { AuthService } from '../../services/auth.service';
import { Shelf, CreateShelfDto } from '../../models/shelf.model';
import { Book } from '../../models/book.model';

interface ShelfWithPreview extends Shelf {
  bookPreviews?: Book[];
  bookCount?: number;
}

@Component({
  selector: 'app-shelves',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './shelves.html',
  styleUrls: ['./shelves.css']
})
export class ShelvesComponent implements OnInit {
  shelves = signal<ShelfWithPreview[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);
  
  // Create shelf modal
  showCreateModal = signal(false);
  newShelfName = signal('');
  newShelfIsPublic = signal(true);
  creating = signal(false);
  
  // Edit shelf modal
  showEditModal = signal(false);
  editingShelf = signal<Shelf | null>(null);
  editShelfName = signal('');
  editShelfIsPublic = signal(true);
  updating = signal(false);

  constructor(
    private shelvesService: ShelvesService,
    public authService: AuthService
  ) {}

  ngOnInit() {
    if (!this.authService.isAuthenticated()) {
      this.error.set('Please login to view your shelves');
      this.loading.set(false);
      return;
    }
    
    this.loadShelves();
  }

  loadShelves() {
    this.loading.set(true);
    this.error.set(null);
    
    this.shelvesService.getShelves().subscribe({
      next: (shelves: Shelf[]) => {
        // Load book previews for each shelf
        const shelvesWithPreviews: ShelfWithPreview[] = shelves.map(shelf => ({
          ...shelf,
          bookPreviews: [],
          bookCount: 0
        }));
        this.shelves.set(shelvesWithPreviews);
        
        // Load books for each shelf in the background
        shelves.forEach((shelf, index) => {
          this.shelvesService.getShelfBooks(shelf.shelfId).subscribe({
            next: (data: any) => {
              const books = data.books.slice(0, 8); // Get first 8 books for preview
              this.shelves.update((currentShelves: ShelfWithPreview[]) => {
                const updated = [...currentShelves];
                updated[index] = {
                  ...updated[index],
                  bookPreviews: books.map((b: any) => ({
                    bookId: b.bookId,
                    title: b.title,
                    authorName: b.authorName,
                    description: b.description,
                    isbn: b.isbn,
                    pageCount: b.pageCount,
                    publishDate: b.publishDate,
                    coverImageUrl: b.coverImageUrl,
                    languageId: b.languageId,
                    totalReaders: b.totalReaders,
                    createdAt: b.createdAt,
                    updatedAt: b.updatedAt,
                    genres: b.genres,
                    tags: b.tags
                  })),
                  bookCount: data.books.length
                };
                return updated;
              });
            },
            error: (err: any) => {
              console.error(`Error loading books for shelf ${shelf.name}:`, err);
            }
          });
        });
        
        this.loading.set(false);
      },
      error: (err: any) => {
        this.error.set('Failed to load your shelves');
        this.loading.set(false);
        console.error('Error loading shelves:', err);
      }
    });
  }

  openCreateModal() {
    this.newShelfName.set('');
    this.newShelfIsPublic.set(true);
    this.showCreateModal.set(true);
  }

  closeCreateModal() {
    this.showCreateModal.set(false);
  }

  createShelf() {
    const name = this.newShelfName().trim();
    if (!name) return;

    this.creating.set(true);

    const dto: CreateShelfDto = {
      name,
      isPublic: this.newShelfIsPublic(),
    };

    this.shelvesService.createShelf(dto).subscribe({
      next: (shelf: Shelf) => {
        const newShelfWithPreview: ShelfWithPreview = {
          ...shelf,
          bookPreviews: [],
          bookCount: 0
        };
        this.shelves.update((shelves: ShelfWithPreview[]) => [...shelves, newShelfWithPreview]);
        this.creating.set(false);
        this.closeCreateModal();
      },
      error: (err: any) => {
        this.creating.set(false);
        if (err.status === 409) {
          alert('A shelf with this name already exists');
        } else {
          alert('Failed to create shelf');
        }
        console.error('Error creating shelf:', err);
      }
    });
  }

  openEditModal(shelf: Shelf) {
    this.editingShelf.set(shelf);
    this.editShelfName.set(shelf.name);
    this.editShelfIsPublic.set(shelf.isPublic);
    this.showEditModal.set(true);
  }

  closeEditModal() {
    this.showEditModal.set(false);
    this.editingShelf.set(null);
  }

  updateShelf() {
    const shelf = this.editingShelf();
    if (!shelf) return;

    const name = this.editShelfName().trim();
    if (!name) return;

    this.updating.set(true);

    this.shelvesService.updateShelf(shelf.shelfId, {
      name,
      isPublic: this.editShelfIsPublic(),
    }).subscribe({
      next: (updatedShelf: Shelf) => {
        this.shelves.update((shelves: ShelfWithPreview[]) =>
          shelves.map((s: ShelfWithPreview) => 
            s.shelfId === updatedShelf.shelfId 
              ? { ...updatedShelf, bookPreviews: s.bookPreviews, bookCount: s.bookCount }
              : s
          )
        );
        this.updating.set(false);
        this.closeEditModal();
      },
      error: (err: any) => {
        this.updating.set(false);
        if (err.status === 409) {
          alert('A shelf with this name already exists');
        } else {
          alert('Failed to update shelf');
        }
        console.error('Error updating shelf:', err);
      }
    });
  }

  deleteShelf(shelf: Shelf) {
    if (!confirm(`Delete shelf "${shelf.name}"? All books will be removed from this shelf.`)) {
      return;
    }

    this.shelvesService.deleteShelf(shelf.shelfId).subscribe({
      next: () => {
        this.shelves.update((shelves: ShelfWithPreview[]) =>
          shelves.filter((s: ShelfWithPreview) => s.shelfId !== shelf.shelfId)
        );
      },
      error: (err: any) => {
        alert('Failed to delete shelf');
        console.error('Error deleting shelf:', err);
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

  // Generate varied book spine heights for realistic appearance
  getBookHeight(index: number, bookId: string): number {
    // Use book ID hash to generate consistent but varied heights (120-160px)
    const hash = bookId.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return 120 + ((hash + index * 13) % 41);
  }
}

/**
 * Seed script to populate the database with sample books
 * Run with: npm run seed
 */
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { BooksService } from './books/books.service';

const SAMPLE_BOOKS = [
  {
    title: 'The Art of Computer Programming',
    authorName: 'Donald Knuth',
    isbn: '9780201896831',
    description: 'A comprehensive monograph written by computer scientist Donald Knuth that covers many kinds of programming algorithms and their analysis.',
    coverImageUrl: 'https://images-na.ssl-images-amazon.com/images/I/41pXMNMJ6kL._SX367_BO1,204,203,200_.jpg',
    publishDate: '1968-01-01',
    pageCount: 672,
    languageId: 1,
    genreIds: [14],
    tags: ['algorithms', 'programming', 'classic'],
  },
  {
    title: 'Clean Code',
    authorName: 'Robert C. Martin',
    isbn: '9780132350884',
    description: "A Handbook of Agile Software Craftsmanship. Even bad code can function. But if code isn't clean, it can bring a development organization to its knees.",
    coverImageUrl: 'https://m.media-amazon.com/images/I/71T7aD3EOTL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '2008-08-01',
    pageCount: 464,
    languageId: 1,
    genreIds: [14],
    tags: ['clean code', 'software engineering', 'best practices'],
  },
  {
    title: 'Design Patterns',
    authorName: 'Gang of Four',
    isbn: '9780201633610',
    description: 'Elements of Reusable Object-Oriented Software. Capturing a wealth of experience about the design of object-oriented software, four top-notch designers present a catalog of simple and succinct solutions to commonly occurring design problems.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/81gtKoapHFL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1994-10-21',
    pageCount: 395,
    languageId: 1,
    genreIds: [14],
    tags: ['design patterns', 'oop', 'architecture'],
  },
  {
    title: 'Eloquent JavaScript',
    authorName: 'Marijn Haverbeke',
    isbn: '9781593279509',
    description: 'A Modern Introduction to Programming. This is a book about JavaScript, programming, and the wonders of the digital.',
    coverImageUrl: 'https://eloquentjavascript.net/img/cover.jpg',
    publishDate: '2018-12-04',
    pageCount: 472,
    languageId: 1,
    genreIds: [14],
    tags: ['javascript', 'web development', 'programming'],
  },
  {
    title: '1984',
    authorName: 'George Orwell',
    isbn: '9780452284234',
    description: 'A dystopian social science fiction novel and cautionary tale. The story takes place in an imagined future, the year 1984, when much of the world has fallen victim to perpetual war, omnipresent government surveillance, historical negationism, and propaganda.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/71kxa1-0mfL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1949-06-08',
    pageCount: 328,
    languageId: 1,
    genreIds: [1, 2],
    tags: ['dystopia', 'classic', 'political'],
  },
  {
    title: 'The Hobbit',
    authorName: 'J.R.R. Tolkien',
    isbn: '9780547928227',
    description: "A fantasy novel and children's book. It follows the quest of home-loving Bilbo Baggins, the hobbit, to win a share of the treasure guarded by a dragon, Smaug.",
    coverImageUrl: 'https://m.media-amazon.com/images/I/712cDO7d73L._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1937-09-21',
    pageCount: 310,
    languageId: 1,
    genreIds: [3],
    tags: ['fantasy', 'adventure', 'classic'],
  },
  {
    title: 'To Kill a Mockingbird',
    authorName: 'Harper Lee',
    isbn: '9780061120084',
    description: 'A novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/81aY1lxk+9L._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1960-07-11',
    pageCount: 324,
    languageId: 1,
    genreIds: [1],
    tags: ['classic', 'coming of age', 'social justice'],
  },
  {
    title: 'The Great Gatsby',
    authorName: 'F. Scott Fitzgerald',
    isbn: '9780743273565',
    description: 'A 1925 novel written by American author F. Scott Fitzgerald that follows a cast of characters living in the fictional towns of West Egg and East Egg on prosperous Long Island in the summer of 1922.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/71FTb9X6wsL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1925-04-10',
    pageCount: 180,
    languageId: 1,
    genreIds: [1],
    tags: ['classic', 'american literature', 'jazz age'],
  },
  {
    title: 'Sapiens',
    authorName: 'Yuval Noah Harari',
    isbn: '9780062316097',
    description: 'A Brief History of Humankind. The book surveys the history of humankind from the evolution of archaic human species in the Stone Age up to the twenty-first century.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/713jIoMO3UL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '2011-01-01',
    pageCount: 443,
    languageId: 1,
    genreIds: [5],
    tags: ['history', 'anthropology', 'science'],
  },
  {
    title: 'Atomic Habits',
    authorName: 'James Clear',
    isbn: '9780735211292',
    description: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones. No matter your goals, Atomic Habits offers a proven framework for improving--every day.',
    coverImageUrl: 'https://m.media-amazon.com/images/I/81YkqyaFVEL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '2018-10-16',
    pageCount: 320,
    languageId: 1,
    genreIds: [18],
    tags: ['habits', 'self-improvement', 'productivity'],
  },
  {
    title: 'Dune',
    authorName: 'Frank Herbert',
    isbn: '9780441172719',
    description: "A 1965 science fiction novel by American author Frank Herbert, originally published as two separate serials in Analog magazine. It tied with Roger Zelazny's This Immortal for the Hugo Award in 1966.",
    coverImageUrl: 'https://m.media-amazon.com/images/I/81zN7udGRUL._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '1965-06-01',
    pageCount: 688,
    languageId: 1,
    genreIds: [4],
    tags: ['science fiction', 'space opera', 'classic'],
  },
  {
    title: 'The Lean Startup',
    authorName: 'Eric Ries',
    isbn: '9780307887894',
    description: "How Today's Entrepreneurs Use Continuous Innovation to Create Radically Successful Businesses. Most startups fail. But many of those failures are preventable.",
    coverImageUrl: 'https://m.media-amazon.com/images/I/81-QB7nDh4L._AC_UY327_FMwebp_QL65_.jpg',
    publishDate: '2011-09-13',
    pageCount: 336,
    languageId: 1,
    genreIds: [9],
    tags: ['startup', 'entrepreneurship', 'innovation'],
  },
];

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const booksService = app.get(BooksService);

  console.log('🌱 Seeding sample books...\n');

  for (const bookData of SAMPLE_BOOKS) {
    try {
      const book = await booksService.create(bookData);
      console.log(`✅ Created: "${book.title}" by ${book.authorName}`);
    } catch (error) {
      console.log(`❌ Failed to create "${bookData.title}": ${error.message}`);
    }
  }

  console.log('\n✨ Seeding complete!');
  await app.close();
  process.exit(0);
}

seed().catch((error) => {
  console.error('❌ Seeding failed:', error);
  process.exit(1);
});

import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserBooksController } from './user-books.controller';
import { UserBooksService } from './user-books.service';
import { UserBook } from './user-book.entity';
import { ReadingStatus } from './reading-status.entity';
import { BooksModule } from '../books/books.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([UserBook, ReadingStatus]),
    BooksModule,
  ],
  controllers: [UserBooksController],
  providers: [UserBooksService],
  exports: [UserBooksService],
})
export class UserBooksModule {}

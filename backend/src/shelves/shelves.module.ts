import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Shelf } from './shelf.entity';
import { ShelfBook } from './shelf-book.entity';
import { Book } from '../books/book.entity';
import { ShelvesService } from './shelves.service';
import { ShelvesController } from './shelves.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Shelf, ShelfBook, Book])],
  controllers: [ShelvesController],
  providers: [ShelvesService],
  exports: [ShelvesService],
})
export class ShelvesModule {}

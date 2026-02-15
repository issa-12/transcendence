import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HealthModule } from './health/health.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { BooksModule } from './books/books.module';
import { UserBooksModule } from './user-books/user-books.module';
import { ShelvesModule } from './shelves/shelves.module';
import { PostsModule } from './posts/posts.module';
import { FriendshipsModule } from './friendships/friendships.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    // Environment variables
    ConfigModule.forRoot({
      isGlobal: true,
    }),

    // Database connection
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('POSTGRES_HOST', 'db'),
        port: config.get<number>('POSTGRES_PORT', 5432),
        username: config.get<string>('POSTGRES_USER', 'bookshelf'),
        password: config.get<string>('POSTGRES_PASSWORD', 'bookshelf_secret_2026'),
        database: config.get<string>('POSTGRES_DB', 'bookshelf'),
        entities: [__dirname + '/**/*.entity{.ts,.js}'],
        synchronize: false, // We use init.sql migrations, never auto-sync in production
        logging: config.get<string>('NODE_ENV') === 'development',
      }),
    }),

    // Feature modules
    HealthModule,
    AuthModule,
    UsersModule,
    BooksModule,
    UserBooksModule,
    ShelvesModule,
    PostsModule,
    FriendshipsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}

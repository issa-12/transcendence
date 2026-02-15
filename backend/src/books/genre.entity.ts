import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('genres')
export class Genre {
  @PrimaryGeneratedColumn({ name: 'genre_id' })
  genreId: number;

  @Column({ type: 'varchar', length: 50, unique: true, name: 'genre_name' })
  genreName: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;
}

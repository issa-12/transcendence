import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('tags')
export class Tag {
  @PrimaryGeneratedColumn({ name: 'tag_id' })
  tagId: number;

  @Column({ type: 'varchar', length: 100, unique: true, name: 'tag_name' })
  tagName: string;

  @Column({ type: 'integer', default: 0, name: 'use_count' })
  useCount: number;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}

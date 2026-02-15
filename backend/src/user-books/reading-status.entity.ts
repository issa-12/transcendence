import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('reading_statuses')
export class ReadingStatus {
  @PrimaryGeneratedColumn({ name: 'status_id' })
  statusId: number;

  @Column({ type: 'varchar', length: 30, unique: true, name: 'status_name' })
  statusName: string;
}

import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  Unique,
} from 'typeorm';
import { User } from '../users/user.entity';

@Entity('friendships')
@Unique(['followerId', 'followingId'])
export class Friendship {
  @PrimaryGeneratedColumn('uuid', { name: 'friendship_id' })
  friendshipId: string;

  @Column({ type: 'uuid', name: 'follower_id' })
  followerId: string;

  @Column({ type: 'uuid', name: 'following_id' })
  followingId: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  // Relations
  @ManyToOne(() => User)
  @JoinColumn({ name: 'follower_id' })
  follower: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'following_id' })
  following: User;
}

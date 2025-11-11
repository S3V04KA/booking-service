import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  CreateDateColumn,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Event } from './event.entity';

/**
 * Сущность бронирования
 * Уникальное ограничение на пару (eventId, userId) гарантирует,
 * что один пользователь не может забронировать одно событие дважды
 */
@Entity('bookings')
@Unique(['eventId', 'userId'])
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int', name: 'event_id' })
  eventId: number;

  @Column({ type: 'varchar', name: 'user_id' })
  userId: string;

  @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
  createdAt: Date;

  @ManyToOne(() => Event, (event) => event.bookings)
  @JoinColumn({ name: 'event_id' })
  event: Event;
}


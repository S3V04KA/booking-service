import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { Booking } from '../entities/booking.entity';
import { Event } from '../entities/event.entity';
import { RedisService } from '../redis/redis.service';
import { RabbitMQService } from '../rabbitmq/rabbitmq.service';
import { ReserveBookingDto } from './dto/reserve-booking.dto';

@Injectable()
export class BookingService {
  private readonly logger = new Logger(BookingService.name);

  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(Event)
    private eventRepository: Repository<Event>,
    private redisService: RedisService,
    private rabbitMQService: RabbitMQService,
    private dataSource: DataSource,
  ) {}

  async reserve(dto: ReserveBookingDto): Promise<Booking> {
    const { event_id, user_id } = dto;
    const lockKey = `booking:lock:${event_id}:${user_id}`;

    this.logger.log(
      `Attempting booking: user ${user_id}, event ${event_id}`,
    );

    const lockAcquired = await this.redisService.acquireLock(lockKey, 10);
    if (!lockAcquired) {
      this.logger.warn(
        `Failed to acquire lock for user ${user_id} on event ${event_id}`,
      );
      throw new ConflictException(
        'Another booking request is being processed. Please try again later.',
      );
    }

    try {
      const event = await this.eventRepository.findOne({
        where: { id: event_id },
      });

      if (!event) {
        this.logger.warn(`Event with id ${event_id} not found`);
        throw new NotFoundException(`Event with id ${event_id} not found`);
      }

      const existingBooking = await this.bookingRepository.findOne({
        where: {
          eventId: event_id,
          userId: user_id,
        },
      });

      if (existingBooking) {
        this.logger.warn(
          `User ${user_id} has already booked event ${event_id}`,
        );
        throw new ConflictException(
          `User ${user_id} has already booked this event`,
        );
      }

      const bookingCount = await this.bookingRepository.count({
        where: { eventId: event_id },
      });

      if (bookingCount >= event.totalSeats) {
        this.logger.warn(
          `No available seats for event ${event_id} (booked: ${bookingCount}/${event.totalSeats})`,
        );
        throw new BadRequestException(
          `No available seats for event ${event_id}`,
        );
      }

      const booking = this.bookingRepository.create({
        eventId: event_id,
        userId: user_id,
      });

      const savedBooking = await this.bookingRepository.save(booking);
      this.logger.log(
        `Booking created: id=${savedBooking.id}, user=${user_id}, event=${event_id}`,
      );

      this.rabbitMQService
        .publishBookingNotification({
          bookingId: savedBooking.id,
          eventId: event_id,
          userId: user_id,
          eventName: event.name,
        })
        .catch((error) => {
          this.logger.error(
            `Failed to send booking notification: ${error.message}`,
          );
        });

      return savedBooking;
    } finally {
      await this.redisService.releaseLock(lockKey);
    }
  }

  async getAll(): Promise<Booking[]> {
    const bookings = await this.bookingRepository.find();

    return bookings;
  }

  async cancel(id: number): Promise<void> {
    const booking = await this.bookingRepository.findOne({
      where: { id },
    });

    if (!booking) {
      this.logger.warn(`Booking with id ${id} not found`);
      throw new NotFoundException(`Booking with id ${id} not found`);
    }

    await this.bookingRepository.remove(booking);
    this.logger.log(`Booking cancelled: id=${id}`);
  }

  async findAllEvents(): Promise<Event[]> {
    return this.eventRepository.find({
      order: { id: 'ASC' },
    });
  }
}


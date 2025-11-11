import {
  Controller,
  Post,
  Delete,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBadRequestResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
  ApiParam,
} from '@nestjs/swagger';
import { BookingService } from './booking.service';
import { ReserveBookingDto } from './dto/reserve-booking.dto';
import { BookingResponseDto, BookingsResponseDto } from './dto/booking-response.dto';
import { EventsResponseDto } from './dto/event-response.dto';

@ApiTags('bookings')
@Controller('bookings')
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  @Get('')
  @HttpCode(HttpStatus.FOUND)
  async getAll(): Promise<BookingsResponseDto> {
    const bookings = await this.bookingService.getAll();

    return {
      success: true,
      data: bookings.map(b => ({created_at: b.createdAt, event_id: b.eventId, id: b.id, user_id: b.userId}))
    };
  }

  @Post('reserve')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Reserve a seat for an event',
    description: 'Creates a booking for a user to attend an event. One user cannot book the same event twice.',
  })
  @ApiResponse({
    status: 201,
    description: 'Booking created successfully',
    type: BookingResponseDto,
  })
  @ApiBadRequestResponse({
    description: 'Bad request - invalid data or no available seats',
    schema: {
      example: {
        statusCode: 400,
        message: 'No available seats for event 1',
        error: 'Bad Request',
      },
    },
  })
  @ApiNotFoundResponse({
    description: 'Event not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Event with id 1 not found',
        error: 'Not Found',
      },
    },
  })
  @ApiConflictResponse({
    description: 'Conflict - user already booked this event or another request is processing',
    schema: {
      example: {
        statusCode: 409,
        message: 'User user123 has already booked this event',
        error: 'Conflict',
      },
    },
  })
  async reserve(@Body() dto: ReserveBookingDto): Promise<BookingResponseDto> {
    const booking = await this.bookingService.reserve(dto);
    
    return {
      success: true,
      data: {
        id: booking.id,
        event_id: booking.eventId,
        user_id: booking.userId,
        created_at: booking.createdAt,
      },
    };
  }

  @Get('events')
  @ApiOperation({
    summary: 'Get all events',
    description: 'Returns a list of all available events',
  })
  @ApiResponse({
    status: 200,
    description: 'List of events',
    type: EventsResponseDto,
  })
  async getEvents(): Promise<EventsResponseDto> {
    const events = await this.bookingService.findAllEvents();
    
    return {
      success: true,
      data: events.map((event) => ({
        id: event.id,
        name: event.name,
        total_seats: event.totalSeats,
      })),
    };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Cancel a booking',
    description: 'Deletes a booking by ID',
  })
  @ApiParam({
    name: 'id',
    type: Number,
    description: 'Booking ID',
    example: 1,
  })
  @ApiResponse({
    status: 204,
    description: 'Booking cancelled successfully',
  })
  @ApiNotFoundResponse({
    description: 'Booking not found',
    schema: {
      example: {
        statusCode: 404,
        message: 'Booking with id 1 not found',
        error: 'Not Found',
      },
    },
  })
  async cancel(@Param('id', ParseIntPipe) id: number): Promise<void> {
    await this.bookingService.cancel(id);
  }
}


import { ApiProperty } from '@nestjs/swagger';

export class BookingDataDto {
  @ApiProperty({ example: 1, description: 'Booking ID' })
  id: number;

  @ApiProperty({ example: 1, description: 'Event ID' })
  event_id: number;

  @ApiProperty({ example: 'user123', description: 'User ID' })
  user_id: string;

  @ApiProperty({
    example: '2024-01-15T10:30:00.000Z',
    description: 'Booking creation timestamp',
  })
  created_at: Date;
}

export class BookingResponseDto {
  @ApiProperty({ example: true, description: 'Success flag' })
  success: boolean;

  @ApiProperty({ type: BookingDataDto, description: 'Booking data' })
  data: BookingDataDto;
}

export class BookingsResponseDto {
  @ApiProperty({ example: true, description: 'Success flag' })
  success: boolean;

  @ApiProperty({ type: BookingDataDto, isArray: true, description: 'Booking data' })
  data: BookingDataDto[];
}
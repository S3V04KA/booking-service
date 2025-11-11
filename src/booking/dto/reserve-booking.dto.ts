import { IsInt, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

/**
 * DTO для создания бронирования
 */
export class ReserveBookingDto {
  @ApiProperty({
    description: 'Event ID',
    example: 1,
    type: Number,
  })
  @IsInt()
  @IsNotEmpty()
  event_id: number;

  @ApiProperty({
    description: 'User ID',
    example: 'user123',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  user_id: string;
}


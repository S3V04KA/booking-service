import { ApiProperty } from '@nestjs/swagger';

export class EventDto {
  @ApiProperty({ example: 1, description: 'Event ID' })
  id: number;

  @ApiProperty({ example: 'Concert', description: 'Event name' })
  name: string;

  @ApiProperty({ example: 100, description: 'Total available seats' })
  total_seats: number;
}

export class EventsResponseDto {
  @ApiProperty({ example: true, description: 'Success flag' })
  success: boolean;

  @ApiProperty({ type: [EventDto], description: 'List of events' })
  data: EventDto[];
}


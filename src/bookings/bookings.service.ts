import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { EventsService } from '../events/events.service.js';
import type { Booking } from './booking.entity.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  private bookings: Booking[] = [];
  private nextId = 1;

  // Nest creates EventsService once and passes it in: dependency injection
  constructor(private readonly events: EventsService) {}

  findAll(): Booking[] {
    return [...this.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  create(eventId: number, dto: CreateBookingDto): Booking {
    const event = this.events.findOne(eventId);
    const seatsLeft = event.capacity - event.booked;
    if (dto.seats > seatsLeft) {
      throw new ConflictException(`Only ${seatsLeft} seat(s) left`);
    }

    event.booked += dto.seats;
    const booking: Booking = {
      id: this.nextId++,
      eventId,
      name: dto.name,
      email: dto.email,
      seats: dto.seats,
      createdAt: new Date().toISOString(),
    };
    this.bookings.push(booking);
    return booking;
  }

  remove(id: number): void {
    const index = this.bookings.findIndex((booking) => booking.id === id);
    if (index === -1) throw new NotFoundException(`Booking ${id} not found`);

    const [booking] = this.bookings.splice(index, 1);
    this.events.findOne(booking.eventId).booked -= booking.seats;
  }
}

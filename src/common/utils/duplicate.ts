import { ConflictException } from '@nestjs/common';

// Mongo reports unique-index violations with code 11000
export function throwIfDuplicate(err: any, message: string): void {
  if (err?.code === 11000) throw new ConflictException(message);
}

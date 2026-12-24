import { ConflictException } from '@nestjs/common';

// Mongo reports unique-index violations with code 11000
export function throwIfDuplicate(err: unknown, message: string): void {
  if (typeof err === 'object' && err !== null && 'code' in err && err.code === 11000) {
    throw new ConflictException(message);
  }
}

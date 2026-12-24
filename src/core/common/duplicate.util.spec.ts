import { ConflictException } from '@nestjs/common';
import { throwIfDuplicate } from './duplicate.util';

describe('throwIfDuplicate', () => {
  it('throws ConflictException when MongoDB error code is 11000', () => {
    expect(() => throwIfDuplicate({ code: 11000 }, 'Already exists')).toThrow(ConflictException);
    expect(() => throwIfDuplicate({ code: 11000 }, 'Already exists')).toThrow('Already exists');
  });

  it('does nothing for non-duplicate errors', () => {
    expect(() => throwIfDuplicate({ code: 500 }, 'Already exists')).not.toThrow();
    expect(() => throwIfDuplicate(new Error('Other failure'), 'Already exists')).not.toThrow();
    expect(() => throwIfDuplicate(null, 'Already exists')).not.toThrow();
  });
});

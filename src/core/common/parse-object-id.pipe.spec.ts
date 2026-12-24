import { BadRequestException } from '@nestjs/common';
import { ParseObjectIdPipe } from './parse-object-id.pipe';

describe('ParseObjectIdPipe', () => {
  const pipe = new ParseObjectIdPipe();

  it('returns valid MongoDB ObjectIds unchanged', () => {
    const validId = '507f1f77bcf86cd799439011';
    expect(pipe.transform(validId)).toBe(validId);
  });

  it('throws BadRequestException for invalid ObjectIds', () => {
    expect(() => pipe.transform('not-an-object-id')).toThrow(BadRequestException);
  });
});

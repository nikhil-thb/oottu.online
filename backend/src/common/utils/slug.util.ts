import slugify from 'slugify';
import { randomBytes } from 'crypto';

export function makeUniqueSlug(baseText: string): string {
  const clean = slugify(baseText, {
    lower: true,
    strict: true,
    trim: true,
  }).slice(0, 72);
  const suffix = randomBytes(3).toString('hex');
  return `${clean || 'listing'}-${suffix}`;
}

export function makeSimpleSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    trim: true,
  }).slice(0, 80);
}

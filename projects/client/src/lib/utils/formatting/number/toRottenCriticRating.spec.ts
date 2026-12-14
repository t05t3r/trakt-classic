import { describe, expect, it } from 'vitest';
import { toRottenCriticRating } from './toRottenCriticRating.ts';

describe('toRottenCriticRating', () => {
  it('should return "rotten" when rating is 0', () => {
    expect(toRottenCriticRating(0)).toBe('rotten');
  });

  it('should return "unrated" when there is no rating', () => {
    expect(toRottenCriticRating()).toBe('unrated');
    expect(toRottenCriticRating(null)).toBe('unrated');
  });

  it('should return "rotten" when rating is under 0.6', () => {
    expect(toRottenCriticRating(0.59)).toBe('rotten');
    expect(toRottenCriticRating(0.1)).toBe('rotten');
    expect(toRottenCriticRating(0.3)).toBe('rotten');
  });

  it('should return "fresh" when rating is 0.6 or greater', () => {
    expect(toRottenCriticRating(0.6)).toBe('fresh');
    expect(toRottenCriticRating(0.75)).toBe('fresh');
    expect(toRottenCriticRating(1)).toBe('fresh');
  });
});

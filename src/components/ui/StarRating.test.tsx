import {describe, expect, it} from 'vitest';
import {renderToStaticMarkup} from 'react-dom/server';
import {StarRating} from './StarRating';

const html = (node: React.ReactElement | null) =>
  node === null ? '' : renderToStaticMarkup(node);

describe('StarRating', () => {
  it('renders full + empty stars for a whole rating', () => {
    const out = html(<StarRating rating={3} />);
    expect(out).toContain('★★★');
    expect(out).toContain('☆☆');
  });

  it('rounds the rating', () => {
    expect(html(<StarRating rating={3.6} />)).toContain('★★★★☆');
    expect(html(<StarRating rating={3.4} />)).toContain('★★★☆☆');
  });

  it('clamps above 5', () => {
    const out = html(<StarRating rating={9} />);
    expect(out).toContain('★★★★★');
    expect(out).not.toContain('☆');
  });

  it('renders nothing for undefined rating', () => {
    expect(html(<StarRating rating={undefined} />)).toBe('');
  });

  it('renders nothing for a zero rating', () => {
    expect(html(<StarRating rating={0} />)).toBe('');
  });

  it('renders nothing for a negative rating', () => {
    expect(html(<StarRating rating={-1} />)).toBe('');
  });

  it('omits empty stars when showEmpty is false', () => {
    const out = html(<StarRating rating={2} showEmpty={false} />);
    expect(out).toContain('★★');
    expect(out).not.toContain('☆');
  });

  it('sets an aria-label reflecting the clamped rating', () => {
    expect(html(<StarRating rating={4} />)).toContain('aria-label="4/5"');
    expect(html(<StarRating rating={9} />)).toContain('aria-label="5/5"');
  });

  it('applies the className prop', () => {
    const out = html(<StarRating rating={2} className="text-xs text-text-muted" />);
    expect(out).toContain('class="text-xs text-text-muted"');
  });
});

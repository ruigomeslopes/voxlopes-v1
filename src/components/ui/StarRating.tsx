type Props = {
  rating?: number;
  showEmpty?: boolean;
  className?: string;
};

/** Shared 0–5 star rating. Returns nothing for a falsy/undefined/zero rating. */
export function StarRating({rating, showEmpty = true, className}: Props) {
  if (!rating || rating < 0) return null;
  const full = Math.max(0, Math.min(5, Math.round(rating)));
  return (
    <span aria-label={`${full}/5`} className={className}>
      {'★'.repeat(full)}
      {showEmpty ? '☆'.repeat(5 - full) : ''}
    </span>
  );
}

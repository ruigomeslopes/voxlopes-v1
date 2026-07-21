export type StatusScope = 'book' | 'game' | 'place' | 'stadium';

export interface StatusOption {
  value: string;
  label: string;
  color: string;
}

// Hex mirrors the Nocturno tokens (ADR-010). Studio has its own theme, so values
// are inlined here rather than read from the site CSS variables.
const SCOPES: Record<StatusScope, StatusOption[]> = {
  book: [
    {value: 'reading', label: 'Reading', color: '#3DE07B'},
    {value: 'read', label: 'Read', color: '#FF8A3D'},
    {value: 'wishlist', label: 'Wishlist', color: '#B69CFF'}
  ],
  game: [
    {value: 'playing', label: 'Playing', color: '#8B6CFF'},
    {value: 'finished', label: 'Finished', color: '#3DE07B'},
    {value: 'backlog', label: 'Backlog', color: '#888888'}
  ],
  place: [
    {value: 'visited', label: 'Visited', color: '#4FA8FF'},
    {value: 'wishlist', label: 'Wishlist', color: '#B69CFF'}
  ],
  stadium: [
    {value: 'visited', label: 'Visited', color: '#3DE07B'},
    {value: 'wishlist', label: 'Wishlist', color: '#B69CFF'}
  ]
};

export function statusOptions(scope: StatusScope): StatusOption[] {
  return SCOPES[scope];
}

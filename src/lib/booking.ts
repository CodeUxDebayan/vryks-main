/** The booking form's open state, so any button on the page can raise it. */
import { useSyncExternalStore } from 'react';

export interface BookingRequest {
  /** The engagement the visitor clicked, e.g. "Studio Membership". */
  interest?: string;
  /** A need to tick in advance, matching one of the form's options. */
  need?: string;
}

let current: BookingRequest | null = null;
const listeners = new Set<() => void>();
const set = (next: BookingRequest | null) => {
  current = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export const openBooking = (request: BookingRequest = {}) => set(request);
export const closeBooking = () => set(null);
export const useBooking = () => useSyncExternalStore(subscribe, () => current);

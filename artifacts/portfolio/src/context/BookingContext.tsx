import { createContext, useContext, useState } from 'react';

interface BookingContextValue {
  isOpen: boolean;
  open:   () => void;
  close:  () => void;
}

const BookingContext = createContext<BookingContextValue>({
  isOpen: false,
  open:   () => {},
  close:  () => {},
});

export function BookingProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <BookingContext.Provider value={{ isOpen, open: () => setIsOpen(true), close: () => setIsOpen(false) }}>
      {children}
    </BookingContext.Provider>
  );
}

export function useBooking() {
  return useContext(BookingContext);
}

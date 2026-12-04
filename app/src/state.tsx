import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Channel } from "./auth";
import { commitStep, skipStep } from "./flow";
import { offerLabel, type Offer } from "./catalog";
import { MOCK_MEMBER } from "./member";
import { earnPoints, maxRedeem, priceFor } from "./points";
import type { Cadence, Profile, WindowId } from "./profile";
import type { QuestionStep } from "./profile-steps";
import {
  initialPersisted,
  loadPersisted,
  savePersisted,
  type Booking,
  type NotificationChoice,
  type Persisted,
} from "./storage";

type AppState = {
  hydrated: boolean;
  state: Persisted;
  today: Date;
  setOffer: (offer: Offer | null) => void;
  setContact: (channel: Channel, contact: string) => void;
  confirmMember: () => void;
  commit: (step: QuestionStep, patch: Partial<Profile>) => void;
  skip: (step: QuestionStep) => void;
  setNotifications: (value: NotificationChoice) => void;
  setTimes: (windows: WindowId[], cadence: Cadence) => void;
  setMatchIndex: (index: number) => void;
  book: (booking: Booking) => void;
  cancelBooking: () => void;
  /** Marks a session attended: the booking (if it was the booking) clears and the journey moves on a stage. */
  checkIn: (which: "booking" | "sample") => void;
  finish: () => void;
  redo: () => void;
};

const AppContext = createContext<AppState | null>(null);

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Persisted>(initialPersisted);
  const [hydrated, setHydrated] = useState(false);
  const today = useRef(new Date()).current;

  useEffect(() => {
    let active = true;
    void loadPersisted().then((saved) => {
      if (!active) return;
      if (saved) setState(saved);
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    void savePersisted(state);
  }, [hydrated, state]);

  const value = useMemo<AppState>(
    () => ({
      hydrated,
      state,
      today,
      setOffer: (offer) => {
        setState((current) => ({
          ...current,
          offer,
          matchIndex: 0,
          member: current.member ? { ...current.member, plan: offerLabel(offer) } : current.member,
        }));
      },
      setContact: (channel, contact) => {
        setState((current) => ({ ...current, channel, contact }));
      },
      confirmMember: () => {
        setState((current) => ({ ...current, member: { name: MOCK_MEMBER.name, plan: offerLabel(current.offer), points: MOCK_MEMBER.points } }));
      },
      commit: (step, patch) => {
        setState((current) => {
          const next = commitStep(current.profile, current.answered, step, patch);
          return { ...current, ...next, matchIndex: 0 };
        });
      },
      skip: (step) => {
        setState((current) => {
          const next = skipStep(current.profile, current.answered, step);
          return { ...current, ...next, matchIndex: 0 };
        });
      },
      setNotifications: (notifications) => {
        setState((current) => ({ ...current, notifications }));
      },
      setTimes: (windows, cadence) => {
        setState((current) => ({ ...current, profile: { ...current.profile, windows, cadence } }));
      },
      setMatchIndex: (matchIndex) => {
        setState((current) => ({ ...current, matchIndex }));
      },
      book: (booking) => {
        setState((current) => {
          const spend = priceFor(booking.productId, booking.variant);
          const redeem = maxRedeem(Math.min(booking.redeemedPoints ?? 0, current.member?.points ?? 0), spend);
          const redeemed = redeem.points;
          const earned = booking.earnedPoints ?? earnPoints(spend, redeem.dollars);
          const points = Math.max(0, (current.member?.points ?? 0) - redeemed + earned);
          const member = current.member ? { ...current.member, points } : current.member;
          return {
            ...current,
            member,
            booking: { ...booking, redeemedPoints: redeemed || undefined, earnedPoints: earned || undefined },
            onboardingComplete: true,
          };
        });
      },
      cancelBooking: () => {
        setState((current) => {
          const booking = current.booking;
          if (!booking) return current;
          const refund = (booking.redeemedPoints ?? 0) - (booking.earnedPoints ?? 0);
          const member = current.member
            ? { ...current.member, points: Math.max(0, current.member.points + refund) }
            : current.member;
          return { ...current, member, booking: null };
        });
      },
      checkIn: (which) => {
        setState((current) => ({
          ...current,
          booking: which === "booking" && current.booking ? { ...current.booking, attended: true } : current.booking,
          attended: current.attended + 1,
        }));
      },
      finish: () => {
        setState((current) => ({ ...current, onboardingComplete: true }));
      },
      redo: () => {
        setState((current) => ({
          ...initialPersisted(),
          contact: current.contact,
          channel: current.channel,
          member: current.member,
          offer: current.offer,
          attended: current.attended,
        }));
      },
    }),
    [hydrated, state, today],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppState {
  const value = useContext(AppContext);
  if (!value) throw new Error("useApp must be used inside AppStateProvider");
  return value;
}

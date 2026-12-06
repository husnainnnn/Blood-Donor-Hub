// Client-side donor store (localStorage demo mode).
// Seed donors are always shown; donors registered on this device are
// stored locally and merged in. Nothing leaves the browser.

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SEED_DONORS, type Donor } from "./donors";

const STORAGE_KEY = "blood-donor-hub:donors:v1";

interface DonorStore {
  donors: Donor[];
  ready: boolean;
  registerDonor: (donor: Omit<Donor, "id" | "registeredAt">) => Donor;
  removeDonor: (id: string) => void;
}

const DonorContext = createContext<DonorStore | null>(null);

function loadLocal(): Donor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Donor[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DonorProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<Donor[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocal(loadLocal());
    setReady(true);
  }, []);

  const donors = useMemo(() => [...local, ...SEED_DONORS], [local]);

  const registerDonor = useCallback((input: Omit<Donor, "id" | "registeredAt">) => {
    const donor: Donor = {
      ...input,
      id: `local-${Date.now()}`,
      registeredAt: new Date().toISOString().slice(0, 10),
    };
    setLocal((prev) => {
      const next = [donor, ...prev];
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage full or unavailable — the donor still shows this session.
      }
      return next;
    });
    return donor;
  }, []);

  const removeDonor = useCallback((id: string) => {
    setLocal((prev) => {
      const next = prev.filter((d) => d.id !== id);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ donors, ready, registerDonor, removeDonor }),
    [donors, ready, registerDonor, removeDonor],
  );

  return <DonorContext.Provider value={value}>{children}</DonorContext.Provider>;
}

export function useDonors(): DonorStore {
  const ctx = useContext(DonorContext);
  if (!ctx) throw new Error("useDonors must be used inside DonorProvider");
  return ctx;
}

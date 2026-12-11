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
import { donationHistory } from "./donations";
import {
  SEED_REQUESTS,
  type BloodRequest,
  type RequestStatus,
} from "./requests";

const STORAGE_KEY = "blood-donor-hub:donors:v1";
const REQUESTS_STORAGE_KEY = "blood-donor-hub:requests:v1";

interface DonorStore {
  donors: Donor[];
  ready: boolean;
  registerDonor: (donor: Omit<Donor, "id" | "registeredAt" | "donations">) => Donor;
  removeDonor: (id: string) => void;
  /** Log a new donation (added to the donor's history) for one of your own donors. */
  recordDonation: (id: string, date: string, location?: string) => void;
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

  const registerDonor = useCallback((input: Omit<Donor, "id" | "registeredAt" | "donations">) => {
    const id = `local-${Date.now()}`;
    const donor: Donor = {
      ...input,
      id,
      // A last-donation date given at registration becomes the first
      // entry in the donor's history.
      donations: input.lastDonation
        ? [{ id: `${id}-donation-1`, date: input.lastDonation }]
        : [],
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

  const recordDonation = useCallback((id: string, date: string, location?: string) => {
    setLocal((prev) => {
      const next = prev.map((d) => {
        if (d.id !== id) return d;
        const history = donationHistory(d);
        if (history.some((record) => record.date === date)) return d;
        const donations = [
          ...history,
          {
            id: `${id}-donation-${Date.now()}`,
            date,
            ...(location?.trim() ? { location: location.trim() } : {}),
          },
        ].sort((a, b) => a.date.localeCompare(b.date));
        return {
          ...d,
          donations,
          lastDonation:
            d.lastDonation && d.lastDonation > date ? d.lastDonation : date,
        };
      });
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ donors, ready, registerDonor, removeDonor, recordDonation }),
    [donors, ready, registerDonor, removeDonor, recordDonation],
  );

  return <DonorContext.Provider value={value}>{children}</DonorContext.Provider>;
}

export function useDonors(): DonorStore {
  const ctx = useContext(DonorContext);
  if (!ctx) throw new Error("useDonors must be used inside DonorProvider");
  return ctx;
}

// ---- Blood requests (same localStorage demo mode) ----

interface RequestStore {
  requests: BloodRequest[];
  ready: boolean;
  postRequest: (
    input: Omit<BloodRequest, "id" | "postedAt" | "status">,
  ) => BloodRequest;
  setRequestStatus: (id: string, status: RequestStatus) => void;
}

const RequestContext = createContext<RequestStore | null>(null);

function loadLocalRequests(): BloodRequest[] {
  try {
    const raw = localStorage.getItem(REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BloodRequest[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function RequestProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<BloodRequest[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocal(loadLocalRequests());
    setReady(true);
  }, []);

  const requests = useMemo(() => [...local, ...SEED_REQUESTS], [local]);

  const postRequest = useCallback(
    (input: Omit<BloodRequest, "id" | "postedAt" | "status">) => {
      const request: BloodRequest = {
        ...input,
        id: `local-req-${Date.now()}`,
        postedAt: new Date().toISOString().slice(0, 10),
        status: "open",
      };
      setLocal((prev) => {
        const next = [request, ...prev];
        try {
          localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Storage full or unavailable — the request still shows this session.
        }
        return next;
      });
      return request;
    },
    [],
  );

  const setRequestStatus = useCallback((id: string, status: RequestStatus) => {
    setLocal((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, status } : r));
      try {
        localStorage.setItem(REQUESTS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({ requests, ready, postRequest, setRequestStatus }),
    [requests, ready, postRequest, setRequestStatus],
  );

  return (
    <RequestContext.Provider value={value}>{children}</RequestContext.Provider>
  );
}

export function useRequests(): RequestStore {
  const ctx = useContext(RequestContext);
  if (!ctx) throw new Error("useRequests must be used inside RequestProvider");
  return ctx;
}

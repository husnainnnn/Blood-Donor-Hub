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
import { SEED_CAMPS, type BloodCamp, type CampRsvp } from "./camps";

const STORAGE_KEY = "blood-donor-hub:donors:v1";
const REQUESTS_STORAGE_KEY = "blood-donor-hub:requests:v1";
const CAMPS_STORAGE_KEY = "blood-donor-hub:camps:v1";
const RSVPS_STORAGE_KEY = "blood-donor-hub:camp-rsvps:v1";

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


// ---- Donation camps + RSVPs (same localStorage demo mode) ----

interface CampStore {
  camps: BloodCamp[];
  rsvps: CampRsvp[];
  ready: boolean;
  addCamp: (input: Omit<BloodCamp, "id" | "rsvpBaseline">) => BloodCamp;
  rsvpToCamp: (campId: string, name: string, bloodGroup: string) => void;
  cancelRsvp: (campId: string) => void;
  hasRsvpd: (campId: string) => boolean;
}

const CampContext = createContext<CampStore | null>(null);

function loadLocalCamps(): BloodCamp[] {
  try {
    const raw = localStorage.getItem(CAMPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as BloodCamp[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadRsvps(): CampRsvp[] {
  try {
    const raw = localStorage.getItem(RSVPS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CampRsvp[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CampProvider({ children }: { children: ReactNode }) {
  const [local, setLocal] = useState<BloodCamp[]>([]);
  const [rsvps, setRsvps] = useState<CampRsvp[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setLocal(loadLocalCamps());
    setRsvps(loadRsvps());
    setReady(true);
  }, []);

  const camps = useMemo(() => [...local, ...SEED_CAMPS], [local]);

  const addCamp = useCallback((input: Omit<BloodCamp, "id" | "rsvpBaseline">) => {
    const camp: BloodCamp = { ...input, id: `local-camp-${Date.now()}`, rsvpBaseline: 0 };
    setLocal((prev) => {
      const next = [camp, ...prev];
      try {
        localStorage.setItem(CAMPS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Storage full or unavailable — the camp still shows this session.
      }
      return next;
    });
    return camp;
  }, []);

  const rsvpToCamp = useCallback((campId: string, name: string, bloodGroup: string) => {
    setRsvps((prev) => {
      if (prev.some((r) => r.campId === campId)) return prev;
      const next = [
        ...prev,
        { campId, name, bloodGroup, rsvpAt: new Date().toISOString().slice(0, 10) },
      ];
      try {
        localStorage.setItem(RSVPS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const cancelRsvp = useCallback((campId: string) => {
    setRsvps((prev) => {
      const next = prev.filter((r) => r.campId !== campId);
      try {
        localStorage.setItem(RSVPS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const hasRsvpd = useCallback(
    (campId: string) => rsvps.some((r) => r.campId === campId),
    [rsvps],
  );

  const value = useMemo(
    () => ({ camps, rsvps, ready, addCamp, rsvpToCamp, cancelRsvp, hasRsvpd }),
    [camps, rsvps, ready, addCamp, rsvpToCamp, cancelRsvp, hasRsvpd],
  );

  return <CampContext.Provider value={value}>{children}</CampContext.Provider>;
}

export function useCamps(): CampStore {
  const ctx = useContext(CampContext);
  if (!ctx) throw new Error("useCamps must be used inside CampProvider");
  return ctx;
}

"use client";

import {
  createContext,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  SafeApiKeyRecord,
  SerializedCryptoInvoice,
  UserDashboardOverview,
} from "@/lib/crypto-billing";

interface DashboardWorkspaceContextValue {
  overview: UserDashboardOverview;
  keys: SafeApiKeyRecord[];
  invoices: SerializedCryptoInvoice[];
  allowWebhookSimulation: boolean;
  setKeys: Dispatch<SetStateAction<SafeApiKeyRecord[]>>;
  setInvoices: Dispatch<SetStateAction<SerializedCryptoInvoice[]>>;
  applyPlanUpgrade: (next: { plan: string; tokenQuota: number }) => void;
}

const DashboardWorkspaceContext =
  createContext<DashboardWorkspaceContextValue | null>(null);

interface DashboardWorkspaceProviderProps {
  initialOverview: UserDashboardOverview;
  initialKeys: SafeApiKeyRecord[];
  initialInvoices: SerializedCryptoInvoice[];
  allowWebhookSimulation: boolean;
  children: ReactNode;
}

export function DashboardWorkspaceProvider({
  initialOverview,
  initialKeys,
  initialInvoices,
  allowWebhookSimulation,
  children,
}: DashboardWorkspaceProviderProps) {
  const [userPlan, setUserPlan] = useState(initialOverview.user.plan);
  const [tokenQuota, setTokenQuota] = useState(
    initialOverview.user.tokenQuota
  );
  const [tokensUsed, setTokensUsed] = useState(
    initialOverview.user.tokensUsed
  );
  const [keys, setKeys] = useState<SafeApiKeyRecord[]>(initialKeys);
  const [invoices, setInvoices] =
    useState<SerializedCryptoInvoice[]>(initialInvoices);

  useEffect(() => {
    setUserPlan(initialOverview.user.plan);
    setTokenQuota(initialOverview.user.tokenQuota);
    setTokensUsed(initialOverview.user.tokensUsed);
  }, [
    initialOverview.user.plan,
    initialOverview.user.tokenQuota,
    initialOverview.user.tokensUsed,
  ]);

  useEffect(() => {
    setKeys(initialKeys);
  }, [initialKeys]);

  useEffect(() => {
    setInvoices(initialInvoices);
  }, [initialInvoices]);

  const applyPlanUpgrade = useCallback(
    (next: { plan: string; tokenQuota: number }) => {
      setUserPlan(next.plan);
      setTokenQuota(next.tokenQuota);
    },
    []
  );

  const overview = useMemo<UserDashboardOverview>(() => {
    const activeApiKeys = keys.filter((key) => key.isActive).length;
    const totalApiKeys = keys.length;
    const usagePct =
      tokenQuota > 0
        ? Math.min(100, Math.round((tokensUsed / tokenQuota) * 100))
        : 0;

    return {
      ...initialOverview,
      user: {
        ...initialOverview.user,
        plan: userPlan,
        tokenQuota,
        tokensUsed,
        usagePct,
      },
      summary: {
        ...initialOverview.summary,
        tokensUsed,
        tokenQuota,
        usagePct,
        activeApiKeys,
        totalApiKeys,
      },
      recentInvoices: invoices.slice(0, 15),
    };
  }, [initialOverview, keys, invoices, userPlan, tokenQuota, tokensUsed]);

  const value = useMemo<DashboardWorkspaceContextValue>(
    () => ({
      overview,
      keys,
      invoices,
      allowWebhookSimulation,
      setKeys,
      setInvoices,
      applyPlanUpgrade,
    }),
    [overview, keys, invoices, allowWebhookSimulation, applyPlanUpgrade]
  );

  return (
    <DashboardWorkspaceContext.Provider value={value}>
      {children}
    </DashboardWorkspaceContext.Provider>
  );
}

export function useDashboardWorkspace(): DashboardWorkspaceContextValue {
  const ctx = useContext(DashboardWorkspaceContext);
  if (!ctx) {
    throw new Error(
      "useDashboardWorkspace must be used within a DashboardWorkspaceProvider"
    );
  }
  return ctx;
}

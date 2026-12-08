"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useId, useMemo, useRef, useState } from "react";
import { Check, Copy, KeyRound, Plus, Shield, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { QuixToggle } from "@/components/vendor/quix";
import type { SafeApiKeyRecord } from "@/lib/crypto-billing";
import type { Dictionary, Direction, Locale } from "@/lib/i18n";
import { API_KEY_SCOPES, type ApiKeyScope } from "@/lib/validators/dashboard";
import { cn } from "@/lib/utils";

interface RevealedKeyState {
  id: string;
  name: string;
  scope: string;
  plaintextKey: string;
}

interface ApiKeysPanelProps {
  locale: Locale;
  dir: Direction;
  copy: Dictionary["dashboard"]["keys"];
  initialKeys: SafeApiKeyRecord[];
}

const SCOPE_BADGE_STYLES: Record<string, string> = {
  INFERENCE: "border-sky-500/30 bg-sky-500/10 text-sky-300",
  AUDIT: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  READ_ONLY: "border-white/15 bg-white/5 text-zinc-300",
};

function formatTimestamp(locale: Locale, isoString: string): string {
  const date = new Date(isoString);
  const tag = locale === "fa" ? "fa-IR-u-ca-persian" : "en-US";
  return new Intl.DateTimeFormat(tag, {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function ApiKeysPanel({
  locale,
  dir,
  copy,
  initialKeys,
}: ApiKeysPanelProps) {
  const router = useRouter();
  const [keys, setKeys] = useState<SafeApiKeyRecord[]>(initialKeys);
  const [name, setName] = useState("");
  const [scope, setScope] = useState<ApiKeyScope>("INFERENCE");
  const [nameError, setNameError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [revealedKey, setRevealedKey] = useState<RevealedKeyState | null>(null);
  const [copied, setCopied] = useState(false);
  const [busyKeyId, setBusyKeyId] = useState<string | null>(null);
  const [confirmRevokeId, setConfirmRevokeId] = useState<string | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const sectionTitleId = useId();
  const formHeadingId = useId();
  const nameInputId = useId();
  const nameErrorId = useId();
  const scopeSelectId = useId();
  const scopeHintId = useId();
  const revealTitleId = useId();

  useEffect(() => {
    setKeys(initialKeys);
  }, [initialKeys]);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreference = () => setPrefersReducedMotion(mediaQuery.matches);
    syncPreference();
    mediaQuery.addEventListener("change", syncPreference);
    return () => mediaQuery.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US"),
    [locale]
  );

  async function handleCreateKey(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isCreating) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(copy.nameRequired);
      setSubmitError(null);
      nameInputRef.current?.focus();
      return;
    }

    if (trimmedName.length < 2 || trimmedName.length > 60) {
      setNameError(copy.nameLengthError);
      setSubmitError(null);
      nameInputRef.current?.focus();
      return;
    }

    setNameError(null);
    setSubmitError(null);
    setIsCreating(true);

    try {
      const response = await fetch("/api/dashboard/keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: trimmedName, scope }),
      });

      const payload = (await response.json().catch(() => null)) as
        | {
            apiKey?: SafeApiKeyRecord;
            plaintextKey?: string;
            error?: string;
            fieldErrors?: Record<string, string[] | undefined>;
          }
        | null;

      if (!response.ok || !payload?.apiKey || !payload.plaintextKey) {
        const fieldMsg = payload?.fieldErrors?.name?.[0];
        const errMsg = fieldMsg || payload?.error || copy.createError;
        if (fieldMsg) {
          setNameError(fieldMsg);
          nameInputRef.current?.focus();
        } else {
          setSubmitError(errMsg);
        }
        toast.error(errMsg);
        return;
      }

      setKeys((prev) => [payload.apiKey!, ...prev]);
      setRevealedKey({
        id: payload.apiKey.id,
        name: payload.apiKey.name,
        scope: payload.apiKey.scope,
        plaintextKey: payload.plaintextKey,
      });
      setCopied(false);
      setName("");
      toast.success(copy.createSuccess);
      router.refresh();
    } catch {
      setSubmitError(copy.createError);
      toast.error(copy.createError);
    } finally {
      setIsCreating(false);
    }
  }

  async function handleCopyKey() {
    if (!revealedKey) return;

    let succeeded = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(revealedKey.plaintextKey);
        succeeded = true;
      }
    } catch {
      succeeded = false;
    }

    if (!succeeded) {
      try {
        const area = document.createElement("textarea");
        area.value = revealedKey.plaintextKey;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        succeeded = document.execCommand("copy");
        document.body.removeChild(area);
      } catch {
        succeeded = false;
      }
    }

    if (!succeeded) {
      toast.error(copy.copyError);
      return;
    }

    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2000);
  }

  async function handleToggleKey(apiKey: SafeApiKeyRecord, nextActive: boolean) {
    if (busyKeyId) return;
    setBusyKeyId(apiKey.id);

    const previousKeys = keys;
    setKeys((prev) =>
      prev.map((item) =>
        item.id === apiKey.id ? { ...item, isActive: nextActive } : item
      )
    );

    try {
      const response = await fetch(`/api/dashboard/keys/${apiKey.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: nextActive }),
      });

      const payload = (await response.json().catch(() => null)) as
        | { apiKey?: SafeApiKeyRecord; error?: string }
        | null;

      if (!response.ok || !payload?.apiKey) {
        setKeys(previousKeys);
        toast.error(payload?.error || copy.toggleError);
        return;
      }

      setKeys((prev) =>
        prev.map((item) =>
          item.id === apiKey.id ? payload.apiKey! : item
        )
      );
      toast.success(
        payload.apiKey.isActive
          ? copy.toggleSuccessActive
          : copy.toggleSuccessInactive
      );
      router.refresh();
    } catch {
      setKeys(previousKeys);
      toast.error(copy.toggleError);
    } finally {
      setBusyKeyId(null);
    }
  }

  async function handleRevokeKey(keyId: string) {
    if (busyKeyId) return;
    setBusyKeyId(keyId);

    try {
      const response = await fetch(`/api/dashboard/keys/${keyId}`, {
        method: "DELETE",
      });

      const payload = (await response.json().catch(() => null)) as
        | { deleted?: boolean; error?: string }
        | null;

      if (!response.ok || !payload?.deleted) {
        toast.error(payload?.error || copy.revokeError);
        return;
      }

      setKeys((prev) => prev.filter((item) => item.id !== keyId));
      setConfirmRevokeId(null);
      if (revealedKey?.id === keyId) {
        setRevealedKey(null);
      }
      toast.success(copy.revokeSuccess);
      router.refresh();
    } catch {
      toast.error(copy.revokeError);
    } finally {
      setBusyKeyId(null);
    }
  }

  return (
    <section
      aria-labelledby={sectionTitleId}
      className="rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-6 flex flex-col gap-1 border-b border-white/10 pb-5 text-start">
        <div className="flex items-center gap-2">
          <KeyRound className="size-4 text-sky-400" aria-hidden="true" />
          <h2
            id={sectionTitleId}
            className="text-lg font-semibold tracking-tight text-zinc-100"
          >
            {copy.title}
          </h2>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">
          {copy.subtitle}
        </p>
      </div>

      <form
        onSubmit={handleCreateKey}
        noValidate
        aria-labelledby={formHeadingId}
        className="mb-6 rounded-xl border border-white/10 bg-[#09090b] p-4 sm:p-5"
      >
        <h3
          id={formHeadingId}
          className="mb-4 text-sm font-semibold text-zinc-200"
        >
          {copy.formTitle}
        </h3>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
          <div className="space-y-1.5 lg:col-span-5">
            <label
              htmlFor={nameInputId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.nameLabel}
            </label>
            <input
              ref={nameInputRef}
              id={nameInputId}
              type="text"
              name="keyName"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                if (nameError) setNameError(null);
                if (submitError) setSubmitError(null);
              }}
              placeholder={copy.namePlaceholder}
              minLength={2}
              maxLength={60}
              required
              autoComplete="off"
              spellCheck={false}
              aria-invalid={nameError ? true : undefined}
              aria-describedby={nameError ? nameErrorId : undefined}
              className="min-h-11 w-full rounded-lg border border-white/15 bg-[#121215] px-3.5 text-sm text-zinc-100 placeholder:text-zinc-400/75 transition-colors focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            />
            {nameError ? (
              <p
                id={nameErrorId}
                role="alert"
                className="text-xs font-medium text-rose-400"
              >
                {nameError}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5 lg:col-span-4">
            <label
              htmlFor={scopeSelectId}
              className="block text-xs font-medium text-zinc-300"
            >
              {copy.scopeLabel}
            </label>
            <select
              id={scopeSelectId}
              name="scope"
              value={scope}
              onChange={(event) => setScope(event.target.value as ApiKeyScope)}
              aria-describedby={scopeHintId}
              className="min-h-11 w-full cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-sm text-zinc-100 transition-colors focus-visible:border-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
            >
              {API_KEY_SCOPES.map((itemScope) => (
                <option key={itemScope} value={itemScope}>
                  {copy.scopes[itemScope].label}
                </option>
              ))}
            </select>
            <p id={scopeHintId} className="text-xs leading-relaxed text-zinc-400">
              {copy.scopes[scope].hint}
            </p>
          </div>

          <div className="lg:col-span-3 lg:pt-[22px]">
            <button
              type="submit"
              disabled={isCreating}
              aria-busy={isCreating}
              className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-sky-400/40 bg-sky-500 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              <Plus className="size-4 shrink-0" aria-hidden="true" />
              <span>{isCreating ? copy.submittingButton : copy.submitButton}</span>
            </button>
          </div>
        </div>

        {submitError ? (
          <p role="alert" className="mt-3 text-xs font-medium text-rose-400">
            {submitError}
          </p>
        ) : null}
      </form>

      {revealedKey ? (
        <div
          role="region"
          aria-labelledby={revealTitleId}
          className="mb-6 rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1 text-start">
              <div className="flex items-center gap-2 text-emerald-200">
                <Shield className="size-4 shrink-0" aria-hidden="true" />
                <h3 id={revealTitleId} className="text-sm font-semibold">
                  {copy.revealTitle}
                </h3>
              </div>
              <p className="text-xs leading-relaxed text-emerald-100/90">
                {copy.revealWarning}
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                setRevealedKey(null);
                setCopied(false);
              }}
              aria-label={copy.dismissReveal}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border border-emerald-400/30 bg-[#09090b]/60 px-2.5 text-xs font-medium text-emerald-100 transition-colors hover:border-emerald-300/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-3 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <code
              dir="ltr"
              className="block min-w-0 flex-1 overflow-x-auto rounded-lg border border-emerald-400/30 bg-[#09090b] px-3.5 py-2.5 font-mono text-xs text-emerald-200 select-all sm:text-sm"
            >
              {revealedKey.plaintextKey}
            </code>

            <button
              type="button"
              onClick={handleCopyKey}
              aria-label={`${copy.copyButton} ${revealedKey.name}`}
              className={cn(
                "inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300",
                copied
                  ? "border-emerald-400/60 bg-emerald-500 text-zinc-950"
                  : "border-emerald-400/40 bg-[#09090b] text-emerald-100 hover:border-emerald-300"
              )}
            >
              {copied ? (
                <Check className="size-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="size-4 shrink-0" aria-hidden="true" />
              )}
              <span>{copied ? copy.copiedButton : copy.copyButton}</span>
            </button>

            <span role="status" aria-live="polite" className="sr-only">
              {copied ? copy.copiedAnnouncement : ""}
            </span>
          </div>
        </div>
      ) : null}

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 text-start">
          <h3 className="text-sm font-semibold text-zinc-200">
            {copy.listHeading} ({numberFormatter.format(keys.length)})
          </h3>
        </div>

        {keys.length === 0 ? (
          <div className="flex min-h-[140px] items-center justify-center rounded-xl border border-dashed border-white/15 bg-[#09090b]/60 p-6 text-center text-sm text-zinc-400">
            {copy.emptyState}
          </div>
        ) : (
          <ul className="space-y-3">
            {keys.map((apiKey) => {
              const isBusy = busyKeyId === apiKey.id;
              const isConfirming = confirmRevokeId === apiKey.id;
              const scopeLabel =
                copy.scopes[apiKey.scope as ApiKeyScope]?.label ?? apiKey.scope;

              return (
                <li
                  key={apiKey.id}
                  className="flex flex-col gap-4 rounded-xl border border-white/10 bg-[#09090b] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-2 text-start">
                    <div className="flex flex-wrap items-center gap-2">
                      <bdi
                        dir="auto"
                        className="text-sm font-semibold text-zinc-100"
                      >
                        {apiKey.name}
                      </bdi>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          SCOPE_BADGE_STYLES[apiKey.scope] ??
                            SCOPE_BADGE_STYLES.READ_ONLY
                        )}
                      >
                        {scopeLabel}
                      </span>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium",
                          apiKey.isActive
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                            : "border-white/15 bg-white/5 text-zinc-400"
                        )}
                      >
                        {apiKey.isActive
                          ? copy.activeBadge
                          : copy.inactiveBadge}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400">
                      <span className="inline-flex items-center gap-1.5">
                        <span>{copy.prefixLabel}</span>
                        <code
                          dir="ltr"
                          className="rounded border border-white/10 bg-[#121215] px-2 py-0.5 font-mono text-zinc-200"
                        >
                          {apiKey.keyPrefix}...
                        </code>
                      </span>

                      <span>
                        {copy.createdLabel}{" "}
                        <span className="text-zinc-300">
                          {formatTimestamp(locale, apiKey.createdAt)}
                        </span>
                      </span>

                      <span>
                        {copy.lastUsedLabel}{" "}
                        <span className="text-zinc-300">
                          {apiKey.lastUsedAt
                            ? formatTimestamp(locale, apiKey.lastUsedAt)
                            : copy.neverUsed}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div
                    dir={dir}
                    className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3 sm:justify-end sm:border-t-0 sm:pt-0"
                  >
                    <QuixToggle
                      type="power-gradient"
                      color="#10B981"
                      size={68}
                      checked={apiKey.isActive}
                      onChange={(nextChecked) =>
                        void handleToggleKey(apiKey, nextChecked)
                      }
                      disabled={isBusy}
                      ariaBusy={isBusy}
                      paused={prefersReducedMotion}
                      ariaLabel={`${copy.toggleAriaPrefix} ${apiKey.name}`}
                    />

                    {isConfirming ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void handleRevokeKey(apiKey.id)}
                          disabled={isBusy}
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-rose-500/45 bg-rose-500/20 px-3 text-xs font-semibold text-rose-200 transition-colors hover:bg-rose-500/30 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                        >
                          {isBusy ? copy.revoking : copy.revokeConfirm}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmRevokeId(null)}
                          disabled={isBusy}
                          className="inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-200 transition-colors hover:border-white/30 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-300"
                        >
                          {copy.revokeCancel}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmRevokeId(apiKey.id)}
                        disabled={isBusy}
                        aria-label={`${copy.revokeButton} ${apiKey.name}`}
                        className="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-white/10 bg-[#121215] px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-200 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
                      >
                        <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
                        <span>{copy.revokeButton}</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

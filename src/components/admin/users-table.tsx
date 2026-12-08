"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import type { AdminUserSummary } from "@/lib/admin-metrics";
import { splitBidiRuns, type Dictionary, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

function renderBidi(text: string) {
  return splitBidiRuns(text).map((part, idx) =>
    part.isLtr ? (
      <bdi key={idx} dir="ltr" className="inline-block">
        {part.value}
      </bdi>
    ) : (
      part.value
    )
  );
}

interface UsersTableProps {
  locale: Locale;
  currentUserId: string;
  copy: Dictionary["admin"]["usersTable"];
  users: AdminUserSummary[];
}

const PLAN_OPTIONS = ["STARTER", "PRO", "ENTERPRISE"] as const;
const ROLE_OPTIONS = ["USER", "ADMIN"] as const;

export function UsersTable({
  locale,
  currentUserId,
  copy,
  users,
}: UsersTableProps) {
  const router = useRouter();
  const [rows, setRows] = useState<AdminUserSummary[]>(users);
  const [savingIds, setSavingIds] = useState<Record<string, boolean>>({});
  const captionId = useId();
  const hintId = useId();

  useEffect(() => {
    setRows(users);
  }, [users]);

  const intlLocale = locale === "fa" ? "fa-IR" : "en-US";
  const numberFormatter = useMemo(
    () => new Intl.NumberFormat(intlLocale),
    [intlLocale]
  );
  const compactFormatter = useMemo(
    () =>
      new Intl.NumberFormat(intlLocale, {
        notation: "compact",
        maximumFractionDigits: 1,
      }),
    [intlLocale]
  );

  const updateUserField = async (
    targetUserId: string,
    patch: { plan?: "STARTER" | "PRO" | "ENTERPRISE"; role?: "USER" | "ADMIN" }
  ) => {
    if (savingIds[targetUserId]) return;

    const snapshot = rows;
    setSavingIds((prev) => ({ ...prev, [targetUserId]: true }));
    setRows((prev) =>
      prev.map((item) =>
        item.id === targetUserId ? { ...item, ...patch } : item
      )
    );

    try {
      const response = await fetch(`/api/admin/users/${targetUserId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });

      const payload = (await response.json().catch(() => null)) as {
        user?: AdminUserSummary;
        error?: string;
      } | null;

      if (!response.ok || !payload?.user) {
        setRows(snapshot);
        toast.error(copy.updateError);
        return;
      }

      setRows((prev) =>
        prev.map((item) => (item.id === targetUserId ? payload.user! : item))
      );
      toast.success(copy.updateSuccess);
      router.refresh();
    } catch {
      setRows(snapshot);
      toast.error(copy.updateError);
    } finally {
      setSavingIds((prev) => ({ ...prev, [targetUserId]: false }));
    }
  };

  return (
    <section
      aria-label={copy.title}
      className="min-w-0 rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6"
    >
      <div className="mb-4 flex flex-col gap-1 text-start">
        <h2 className="text-base font-semibold tracking-tight text-zinc-100">
          {renderBidi(copy.title)}
        </h2>
        <p className="text-sm text-zinc-400">{copy.subtitle}</p>
        <p id={hintId} className="text-xs text-zinc-400 sm:hidden">
          {copy.scrollHint}
        </p>
      </div>

      <div
        tabIndex={0}
        role="region"
        aria-labelledby={captionId}
        aria-describedby={hintId}
        className="min-w-0 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#09090b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-100"
      >
        <table className="w-full min-w-[640px] border-collapse text-start text-sm lg:min-w-full">
          <caption id={captionId} className="sr-only">
            {copy.caption}
          </caption>
          <thead>
            <tr className="border-b border-white/10 bg-[#121215]/70 text-xs font-medium text-zinc-400">
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colUser}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colPlan}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colRole}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colQuota}
              </th>
              <th scope="col" className="px-4 py-3 text-start font-medium">
                {copy.colKeys}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-sm text-zinc-400"
                >
                  {copy.empty}
                </td>
              </tr>
            ) : (
              rows.map((user) => {
                const isSelf = user.id === currentUserId;
                const isSaving = Boolean(savingIds[user.id]);
                const usagePct =
                  user.tokenQuota > 0
                    ? Math.min(
                        100,
                        Math.round((user.tokensUsed / user.tokenQuota) * 100)
                      )
                    : 0;

                return (
                  <tr
                    key={user.id}
                    aria-busy={isSaving}
                    className={cn(
                      "transition-colors hover:bg-white/[0.02]",
                      isSaving && "opacity-75"
                    )}
                  >
                    <th
                      scope="row"
                      className="px-4 py-3.5 text-start font-normal align-middle"
                    >
                      <div className="flex flex-col gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <bdi dir="auto" className="font-medium text-zinc-100">
                            {user.name}
                          </bdi>
                          {isSelf ? (
                            <span className="rounded border border-emerald-500/30 bg-emerald-500/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300">
                              {copy.youBadge}
                            </span>
                          ) : null}
                          {isSaving ? (
                            <span
                              aria-live="polite"
                              className="text-xs text-zinc-400"
                            >
                              {copy.saving}
                            </span>
                          ) : null}
                        </div>
                        <span
                          dir="ltr"
                          className="inline-block font-mono text-xs text-zinc-400 tabular-nums"
                        >
                          {user.email}
                        </span>
                      </div>
                    </th>

                    <td className="px-4 py-3.5 align-middle">
                      <select
                        aria-label={`${copy.planLabelPrefix} ${user.email}`}
                        value={user.plan}
                        disabled={isSaving}
                        onChange={(event) => {
                          const nextPlan = event.target.value as
                            | "STARTER"
                            | "PRO"
                            | "ENTERPRISE";
                          void updateUserField(user.id, { plan: nextPlan });
                        }}
                        className="min-h-11 min-w-[132px] cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {PLAN_OPTIONS.map((planKey) => (
                          <option key={planKey} value={planKey}>
                            {copy.plans[planKey]}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex flex-col gap-1">
                        <select
                          aria-label={`${copy.roleLabelPrefix} ${user.email}`}
                          value={user.role}
                          disabled={isSaving || isSelf}
                          onChange={(event) => {
                            const nextRole = event.target.value as
                              | "USER"
                              | "ADMIN";
                            void updateUserField(user.id, { role: nextRole });
                          }}
                          className="min-h-11 min-w-[140px] self-start cursor-pointer rounded-lg border border-white/15 bg-[#121215] px-3 text-xs font-medium text-zinc-100 transition-colors hover:border-white/25 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-zinc-100 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {ROLE_OPTIONS.map((roleKey) => (
                            <option key={roleKey} value={roleKey}>
                              {copy.roles[roleKey]}
                            </option>
                          ))}
                        </select>
                        {isSelf ? (
                          <span className="text-[11px] text-zinc-400">
                            {copy.selfRoleLocked}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <div className="flex min-w-[140px] flex-col gap-1.5">
                        <span className="text-xs font-medium text-zinc-200 tabular-nums">
                          {compactFormatter.format(user.tokensUsed)} /{" "}
                          {compactFormatter.format(user.tokenQuota)}
                        </span>
                        <div
                          role="progressbar"
                          aria-label={`${copy.quotaBarLabel}: ${user.email}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={usagePct}
                          className="h-1.5 w-full overflow-hidden rounded-full bg-white/10"
                        >
                          <div
                            className="h-full rounded-full bg-emerald-500 transition-all"
                            style={{ width: `${usagePct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-middle">
                      <span
                        dir="ltr"
                        className="inline-block font-mono text-xs font-medium text-zinc-300 tabular-nums"
                      >
                        {numberFormatter.format(user.apiKeysCount)}
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

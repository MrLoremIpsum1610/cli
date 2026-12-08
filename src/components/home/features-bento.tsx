import { QuixProgress } from "@/components/vendor/quix";
import { splitBidiRuns, type Dictionary, type Direction } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface FeaturesBentoProps {
  dir: Direction;
  dict: Dictionary;
}

function BidiText({ text }: { text: string }) {
  return (
    <>
      {splitBidiRuns(text).map((part, idx) =>
        part.isLtr ? (
          <bdi key={idx} dir="ltr" className="inline-block tabular-nums">
            {part.value}
          </bdi>
        ) : (
          part.value
        )
      )}
    </>
  );
}

export function FeaturesBento({ dir, dict }: FeaturesBentoProps) {
  const { features } = dict;

  return (
    <section id="features" className="border-b border-white/10 py-16 sm:py-20 lg:py-24">
      <div className="mx-auto w-full max-w-7xl ps-4 pe-4 sm:ps-6 sm:pe-6">
        <div className="max-w-2xl text-start">
          <p className="text-xs font-medium text-emerald-400">
            {features.eyebrow}
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-3xl">
            {features.title}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-pretty text-zinc-400 sm:text-base">
            {features.subtitle}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-12">
          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-7">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.workflow.title}
              </h3>
              <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-zinc-400">
                {features.workflow.description}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4">
              <div className="w-full min-w-0 overflow-x-auto">
                <QuixProgress
                  type="step-segments"
                  dir={dir}
                  steps={features.workflow.steps}
                  current={2}
                  color="#10b981"
                  className="w-full"
                />
              </div>

              <div className="flex min-w-0 flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-xs">
                <span className="font-medium text-emerald-400">
                  {features.workflow.activeStage}
                </span>
                <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2">
                  <code
                    dir="ltr"
                    className="max-w-full whitespace-normal break-words rounded bg-white/5 ps-2 pe-2 py-0.5 font-mono text-[11px] text-zinc-300"
                  >
                    {features.workflow.traceLine}
                  </code>
                  <bdi
                    dir="ltr"
                    className="inline-block shrink-0 rounded-full border border-emerald-500/30 bg-emerald-500/10 ps-2 pe-2 py-0.5 font-mono text-[11px] font-medium tabular-nums text-emerald-300"
                  >
                    {features.workflow.traceBadge}
                  </bdi>
                </div>
              </div>
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-5">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.latency.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {features.latency.description}
              </p>
            </div>

            <div className="flex min-w-0 flex-col gap-4 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-white/10 pb-3">
                <span className="whitespace-nowrap text-2xl font-semibold tracking-tight tabular-nums text-zinc-50 sm:text-3xl">
                  {features.latency.statValue}
                </span>
                <span className="text-xs text-zinc-400">
                  {features.latency.statLabel}
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {features.latency.regions.map((region) => (
                  <div key={region.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span dir="ltr" className="font-mono text-zinc-300">
                        {region.name}
                      </span>
                      <bdi
                        dir="ltr"
                        className="inline-block font-mono font-medium tabular-nums text-zinc-400"
                      >
                        {region.ms}
                      </bdi>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-emerald-400/80"
                        style={{ width: `${region.width}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-5">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.rbac.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                {features.rbac.description}
              </p>
            </div>

            <div className="divide-y divide-white/10 rounded-xl border border-white/10 bg-[#18181c]">
              {features.rbac.roles.map((item, idx) => (
                <div
                  key={item.role}
                  className="flex min-w-0 items-center justify-between gap-3 ps-4 pe-4 py-3 text-start"
                >
                  <div className="min-w-0">
                    <p
                      dir="ltr"
                      className="font-mono text-xs font-semibold text-zinc-100"
                    >
                      {item.role}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">
                      <BidiText text={item.scope} />
                    </p>
                  </div>
                  <bdi
                    dir="ltr"
                    className={cn(
                      "inline-block shrink-0 rounded-full ps-2.5 pe-2.5 py-0.5 font-mono text-[11px] font-medium",
                      idx === 0
                        ? "bg-zinc-100 text-zinc-950"
                        : idx === 1
                          ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                          : "border border-white/10 bg-white/5 text-zinc-300"
                    )}
                  >
                    {item.badge}
                  </bdi>
                </div>
              ))}
            </div>
          </article>

          <article className="@container flex min-w-0 flex-col justify-between gap-6 rounded-2xl border border-white/10 bg-[#121215] p-4 sm:p-6 lg:col-span-7">
            <div className="text-start">
              <h3 className="text-lg font-semibold text-zinc-50">
                {features.checkout.title}
              </h3>
              <p className="mt-1.5 max-w-[56ch] text-sm leading-relaxed text-zinc-400">
                <BidiText text={features.checkout.description} />
              </p>
            </div>

            <div className="grid min-w-0 grid-cols-1 gap-3 @md:grid-cols-2">
              <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4 text-start">
                <span className="text-xs font-medium text-zinc-400">
                  {features.checkout.diffTitle}
                </span>
                <div className="flex min-w-0 flex-col gap-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 ps-3 pe-3 py-2 text-xs text-zinc-300">
                    <span>{features.checkout.ltrName}</span>
                    <code
                      dir="ltr"
                      className="inline-block font-mono text-[11px] text-zinc-200"
                    >
                      {features.checkout.ltrCode}
                    </code>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 ps-3 pe-3 py-2 text-xs text-emerald-200">
                    <span>{features.checkout.rtlName}</span>
                    <code
                      dir="ltr"
                      className="inline-block font-mono text-[11px] text-emerald-200"
                    >
                      {features.checkout.rtlCode}
                    </code>
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#18181c] p-3.5 sm:p-4 text-start">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-zinc-300">
                    <BidiText text={features.checkout.invoiceTitle} />
                  </span>
                  <bdi
                    dir="ltr"
                    className="inline-block font-mono text-xs text-zinc-400"
                  >
                    {features.checkout.invoiceId}
                  </bdi>
                </div>

                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <bdi
                    dir="ltr"
                    className="inline-block text-xl font-semibold tabular-nums text-zinc-50"
                  >
                    {features.checkout.amount}
                  </bdi>
                  <bdi
                    dir="ltr"
                    className="inline-block font-mono text-[11px] text-zinc-400"
                  >
                    {features.checkout.network}
                  </bdi>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-2.5 text-xs">
                  <span className="text-zinc-400 tabular-nums">
                    <BidiText text={features.checkout.confirmations} />
                  </span>
                  <span className="rounded-full bg-emerald-500/15 ps-2.5 pe-2.5 py-0.5 font-medium text-emerald-300">
                    {features.checkout.status}
                  </span>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

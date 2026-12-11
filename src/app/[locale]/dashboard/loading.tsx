export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((card) => (
          <div
            key={card}
            className="h-44 rounded-2xl border border-white/10 bg-[#121215] p-5 motion-safe:animate-pulse"
          />
        ))}
      </div>

      <div className="h-80 rounded-2xl border border-white/10 bg-[#121215] p-6 motion-safe:animate-pulse" />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="h-72 rounded-2xl border border-white/10 bg-[#121215] p-6 motion-safe:animate-pulse xl:col-span-5" />
        <div className="h-72 rounded-2xl border border-white/10 bg-[#121215] p-6 motion-safe:animate-pulse xl:col-span-7" />
      </div>
    </div>
  );
}

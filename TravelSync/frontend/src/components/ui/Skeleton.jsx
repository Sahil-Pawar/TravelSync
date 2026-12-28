function Skeleton({ className = "" }) {
  return (
    <div
      className={`ts-skeleton rounded-2xl ${className}`}
      aria-hidden="true"
    />
  );
}

export function CardSkeleton() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/70 overflow-hidden shadow-xs">
      <Skeleton className="h-48 rounded-none" />
      <div className="p-5 space-y-3">
        <Skeleton className="h-5 w-2/3" />
        <Skeleton className="h-3.5 w-1/2" />
        <div className="pt-2 space-y-2">
          <Skeleton className="h-2.5 w-full" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-10 flex-1 rounded-xl" />
            <Skeleton className="h-10 w-24 rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}

export function StatSkeleton() {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200/70 shadow-xs flex items-center gap-4">
      <Skeleton className="w-12 h-12 rounded-2xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="h-6 w-24" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

export default Skeleton;


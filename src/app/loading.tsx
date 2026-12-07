import Skeleton from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-6">
      <Skeleton className="h-8 w-1/4" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full max-w-5xl">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <Skeleton key={i} className="h-64 w-full" />
        ))}
      </div>
    </div>
  );
}

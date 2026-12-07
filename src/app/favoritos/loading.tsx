import Skeleton from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-6">
      <Skeleton className="h-8 w-1/3" />
      <div className="space-y-3 w-full max-w-md">
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    </div>
  );
}

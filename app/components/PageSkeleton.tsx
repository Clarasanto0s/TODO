import type { ReactNode } from "react";
import Card from "./ui/Card";
import Skeleton from "./ui/Skeleton";

export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 md:p-8">
      <div className="mx-auto flex max-w-[1120px] flex-col gap-6">
        <div className="flex items-center justify-between">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-10 w-36" />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <Card>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-36" />
          </Card>
          <Card>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-36" />
          </Card>
          <Card>
            <Skeleton className="h-4 w-24" />
            <Skeleton className="mt-4 h-8 w-36" />
          </Card>
        </div>
        <Card>
          <Skeleton className="h-6 w-48" />
          <Skeleton className="mt-4 h-40 w-full" />
        </Card>
      </div>
    </div>
  );
}

type ProtectedLayoutProps = {
  children: ReactNode;
};

export default function ProtectedContainer({ children }: ProtectedLayoutProps) {
  return <>{children}</>;
}

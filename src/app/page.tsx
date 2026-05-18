"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push("/dashboard");
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6 text-foreground">
      <main className="text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
          StockFlow MVP
        </p>
        <h1 className="mt-4 text-4xl font-semibold">Inventory SaaS foundation</h1>
      </main>
    </div>
  );
}

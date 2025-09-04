import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex h-screen w-screen flex-col items-center justify-center gap-6">
      <h1 className="text-7xl font-bold tracking-tighter sm:text-8xl md:text-9xl">
        WaveLink
      </h1>
      <div className="flex items-center justify-center gap-4">
        <Button variant={"outline"} size="lg" asChild>
          <Link href="/login">Login</Link>
        </Button>
        <Button variant={"default"} size="lg" asChild>
          <Link href="/register">Get Started</Link>
        </Button>
      </div>
    </div>
  );
}

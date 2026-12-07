"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button, ButtonLink } from "@/components/ui/Button";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="container-page flex min-h-[70svh] flex-col justify-center pb-20 pt-36">
      <p className="eyebrow mb-4">Something went wrong</p>
      <h1 className="max-w-xl text-3xl font-extrabold sm:text-4xl">We couldn&apos;t load this page.</h1>
      <p className="mt-4 max-w-lg text-lg">Please try again. If the problem continues, call or WhatsApp us directly.</p>
      {error.digest && <p className="mt-2 text-xs text-concrete-500">Reference: {error.digest}</p>}
      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={reset}>
          <RotateCcw className="size-4" /> Try again
        </Button>
        <ButtonLink href="/" variant="outline">
          Go to homepage
        </ButtonLink>
      </div>
    </section>
  );
}

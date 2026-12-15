"use client";

import { useEffect } from "react";

export default function IssuesError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  // No raw error message is ever shown.
  return (
    <main className="flex flex-col gap-5 px-10 py-7">
      <h1 className="m-0 text-[22px] font-semibold">Issues</h1>
      <div className="flex flex-col items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 p-5 py-11">
        <span className="text-base font-semibold">Couldn't load issues</span>
        <span className="leading-normal text-muted-foreground">
          The server didn't respond. Your filters are kept.
        </span>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-2 min-h-11 rounded-lg border border-destructive/50 px-[18px] font-medium text-destructive hover:bg-destructive/10"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

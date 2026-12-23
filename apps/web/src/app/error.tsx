"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-4 px-6 py-32 text-center">
      <h1 className="text-2xl font-semibold">Something went wrong</h1>
      <p className="text-on-surface-muted text-sm">Please try again. If it keeps happening, email us.</p>
      <button onClick={reset} className="bg-primary text-white px-6 py-3 rounded-full font-bold">Try again</button>
    </div>
  );
}

// Decorative animated voice waveform (CSS only).
export default function Waveform({ bars = 32, className = "h-14" }: Readonly<{ bars?: number; className?: string }>) {
  return (
    <div aria-hidden className={`flex items-center justify-center gap-1 ${className}`}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="wave-bar w-1 h-full rounded-full bg-primary/80"
          style={{ animationDelay: `${(i * 97) % 1200}ms`, animationDuration: `${900 + ((i * 53) % 700)}ms` }}
        />
      ))}
    </div>
  );
}

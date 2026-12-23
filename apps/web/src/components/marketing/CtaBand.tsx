import Link from "next/link";

export default function CtaBand({ title = "Let's build your voice agent", body = "Tell us what you want it to do. We will show you a working agent on your own use case." }: Readonly<{ title?: string; body?: string }>) {
  return (
    <section className="max-w-4xl mx-auto px-6 py-20 text-center">
      <div className="bg-primary text-white rounded-3xl px-8 py-14 shadow-sm">
        <h2 className="text-3xl sm:text-4xl font-serif tracking-tight">{title}</h2>
        <p className="mt-4 text-white/90 max-w-xl mx-auto leading-relaxed">{body}</p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/contact" className="bg-white text-primary px-8 py-3.5 rounded-full font-bold hover:opacity-90 transition-opacity">Talk to us</Link>
          <Link href="/pricing" className="border border-white/60 text-white px-8 py-3.5 rounded-full font-semibold hover:bg-white/10 transition-colors">See pricing</Link>
        </div>
      </div>
    </section>
  );
}

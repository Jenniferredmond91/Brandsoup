import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-bg to-slate-950">
      <p className="text-soft uppercase tracking-[0.2em] text-xs mb-4">BrandSoup MVP</p>
      <h1 className="text-4xl md:text-6xl font-bold mb-4 max-w-3xl">AI Brand Guideline Consultant</h1>
      <p className="text-lg text-slate-300 max-w-2xl mb-8">
        Turn a full-day workshop into an immersive 20-minute strategy sprint and export your professional brand guideline.
      </p>
      <Link href="/workshop" className="px-8 py-4 bg-accent rounded-full font-semibold hover:opacity-90 transition">
        Start Workshop
      </Link>
    </main>
  );
}

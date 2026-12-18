import Link from "next/link";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-12">
      <Link href="/" className="mb-10 inline-block font-mono text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
        ← back home
      </Link>
      {children}
    </main>
  );
}

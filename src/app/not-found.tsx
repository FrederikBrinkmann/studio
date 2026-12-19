import Link from 'next/link';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Seite nicht gefunden',
};

export default function NotFound() {
  return (
    <main className="container-max section-padding text-center">
      <h1 className="mb-4 text-3xl font-bold tracking-tight md:text-4xl">
        Seite nicht gefunden
      </h1>
      <p className="mb-8 text-lg text-muted-foreground">
        Die angeforderte Seite existiert nicht oder wurde verschoben.
      </p>
      <Link
        href="/"
        className="text-primary underline underline-offset-4 hover:text-foreground"
      >
        Zur Startseite
      </Link>
    </main>
  );
}

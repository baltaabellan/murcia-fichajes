import type { Metadata } from 'next';
import './globals.css';
import { DraftProvider } from '@/lib/draft-context';

export const metadata: Metadata = {
  title: 'Real Murcia CF · Mercado de Fichajes',
  description: 'Draft interactivo de fichajes y simulación de la temporada 2026-27 en Primera RFEF',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>
        <DraftProvider>{children}</DraftProvider>
      </body>
    </html>
  );
}

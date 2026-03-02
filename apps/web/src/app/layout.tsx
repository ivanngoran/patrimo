import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Patrimo',
  description: 'Gestion de patrimoine immobilier',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Call Me POS',
  description: 'Point of Sale Terminal',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}

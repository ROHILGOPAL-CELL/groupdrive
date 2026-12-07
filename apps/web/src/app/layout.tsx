import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/lib/store-provider';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'GroupDrive — Group Car-Buying Marketplace',
  description:
    'Pool car buyer demand, unlock competitive dealership quotations, and track conversions & referral fees.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <AppShell>{children}</AppShell>
        </StoreProvider>
      </body>
    </html>
  );
}

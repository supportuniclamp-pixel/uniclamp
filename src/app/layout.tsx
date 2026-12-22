import '../styles.css';
import { ToastProvider } from '@/components/toast-provider';

export const metadata = {
  title: 'UNIclamp — Pipe Supports & Fixing Systems',
  description: 'Precision-engineered pipe supports, modular systems and industrial fixing solutions.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Outfit:wght@400;500;600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans" suppressHydrationWarning>
        {children}
        <ToastProvider />
      </body>
    </html>
  );
}

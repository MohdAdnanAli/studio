import type {Metadata} from 'next';
import {Geist_Sans, Geist_Mono} from 'geist/font';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist_Sans({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: "Darlin' - Make Your Days Count",
  description: 'AI-powered productivity app to help you make your days count.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}

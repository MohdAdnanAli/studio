import type {Metadata} from 'next';
import { GeistSans, GeistMono } from 'geist/font';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";

// GeistSans and GeistMono are pre-configured font objects.
// GeistSans.variable is already '--font-geist-sans'
// GeistMono.variable is already '--font-geist-mono'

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
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}

import type { Metadata } from 'next';
import { GeistSans, GeistMono } from 'geist/font';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from '@/components/ThemeProvider';

export const metadata: Metadata = {
  title: "Darlin' - Make Your Days Count",
  description: 'AI-powered productivity app to help you make your days count.',
  manifest: '/manifest.json',
  icons: {
    icon: '/favicon.ico', // Standard favicon
    apple: '/apple-touch-icon.png', // Apple touch icon for iOS
    // You can add other icon sizes/types here if needed, e.g., for Android specific icons,
    // though the manifest.json usually handles this primarily.
  },
  appleWebApp: {
    capable: true, // Allows the web app to be run in full-screen mode from the home screen
    statusBarStyle: 'default', // Style of the status bar (default, black, black-translucent)
    title: "Darlin'", // Title for the app on the iOS home screen
  },
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#007BFF' }, // Matches your primary blue for light mode
    { media: '(prefers-color-scheme: dark)', color: '#212529' }, // Matches your dark background for dark mode
  ],
  // It's good practice to include a viewport meta tag, Next.js usually adds a default one.
  // For PWA, ensuring it's 'width=device-width, initial-scale=1' is common.
  // Next.js handles this by default, so explicit addition might be redundant unless specific control is needed.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      {/* <head> is automatically populated by Next.js with metadata object */}
      {/* Manual meta tags for theme-color are now handled by metadata.themeColor */}
      <body className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}

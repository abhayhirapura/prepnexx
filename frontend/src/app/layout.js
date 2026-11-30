import './globals.css';
import { Inter, Poppins } from 'next/font/google';
import { ThemeProvider } from '@/context/ThemeContext';
import { AuthProvider } from '@/context/AuthContext';
import Navbar from '@/components/layout/Navbar';
import Sidebar from '@/components/layout/Sidebar';
import { ClerkProvider } from '@clerk/nextjs';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  weight: ['400', '500', '600', '700']
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-poppins'
});

export const metadata = {
  title: 'PrepNexx — AI-Powered Interview Preparation Platform',
  description: 'AI Mock Interviews, real-time peer coding, personalized roadmaps, and career placement preparation.',
  icons: { icon: '/favicon.ico' }
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${poppins.variable}`}>
      <body className="bg-white dark:bg-brand-bgDark text-brand-textLightPrimary dark:text-brand-textDarkPrimary antialiased selection:bg-brand-primary/20 selection:text-brand-primary">
        <ClerkProvider
          appearance={{
            variables: { colorPrimary: '#6366F1' }
          }}
        >
          <ThemeProvider>
            <AuthProvider>
              <div className="min-h-screen flex flex-col">
                <Navbar />
                <div className="flex flex-1 pt-[72px]">
                  <Sidebar />
                  <main className="flex-1 min-w-0 transition-all duration-300">
                    {children}
                  </main>
                </div>
              </div>
            </AuthProvider>
          </ThemeProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}

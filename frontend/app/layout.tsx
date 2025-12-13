import type { Metadata } from "next"
import { ExpenseProvider } from "@/components/expense-provider"
import { ThemeProvider } from "@/components/theme-provider"
import { Toaster } from "@/components/ui/toaster"
import { FloatingAddButton } from "@/components/floating-add-button"
import "./globals.css"

export const metadata: Metadata = {
  title: "SplitAI - Expense Management",
  description: "Track your shared expenses and balances",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                const theme = localStorage.getItem('theme') || 'system';
                const isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
                if (isDark) {
                  document.documentElement.classList.add('dark');
                } else {
                  document.documentElement.classList.remove('dark');
                }
              })();
            `,
          }}
        />
      </head>
      <body>
        <div className="min-h-screen bg-slate-100 dark:bg-[#050c1f]">
          <ThemeProvider>
            <ExpenseProvider>
              <div className="min-h-screen w-full bg-transparent">
                {children}
                <Toaster />
                <FloatingAddButton />
              </div>
            </ExpenseProvider>
          </ThemeProvider>
        </div>
      </body>
    </html>
  )
}

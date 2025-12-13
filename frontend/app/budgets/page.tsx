import { BudgetsPage } from "@/page-components/BudgetsPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Budgets() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <BudgetsPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


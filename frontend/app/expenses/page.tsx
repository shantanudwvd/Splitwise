import { AllExpensesPage } from "@/page-components/AllExpensesPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Expenses() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <AllExpensesPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}

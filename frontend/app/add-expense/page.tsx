import { AddExpensePage } from "@/page-components/AddExpensePage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function AddExpense() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <AddExpensePage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


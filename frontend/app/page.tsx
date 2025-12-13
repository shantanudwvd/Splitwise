import { DashboardPage } from "@/page-components/DashboardPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main className="min-h-[calc(100vh-4rem)]">
          <DashboardPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


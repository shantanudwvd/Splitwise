import { InsightsPage } from "@/page-components/InsightsPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Insights() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <InsightsPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


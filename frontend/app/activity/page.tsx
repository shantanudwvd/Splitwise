import { ActivityPage } from "@/page-components/ActivityPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Activity() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <ActivityPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


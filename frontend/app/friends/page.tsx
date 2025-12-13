import { FriendsPage } from "@/page-components/FriendsPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Friends() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <FriendsPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


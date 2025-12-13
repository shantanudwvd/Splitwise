import { GroupsPage } from "@/page-components/GroupsPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Groups() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <GroupsPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


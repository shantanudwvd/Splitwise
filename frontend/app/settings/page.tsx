import { SettingsPage } from "@/page-components/SettingsPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function Settings() {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <SettingsPage />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


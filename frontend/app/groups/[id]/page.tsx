import { GroupsDetailPage } from "@/page-components/GroupsDetailPage"
import { Sidebar } from "@/components/Sidebar"
import { Header } from "@/components/Header"
import { MobileNav } from "@/components/mobile-nav"

export default function GroupDetail({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <div className="lg:pl-64">
        <Header />
        <main>
          <GroupsDetailPage groupId={params.id} />
        </main>
        <MobileNav />
      </div>
    </div>
  )
}


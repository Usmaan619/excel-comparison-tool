import { UserProfile } from "@/components/user-profile"
import { DashboardHeader } from "@/components/dashboard-header"

export default function ProfilePage() {
  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader />

      <main className="container mx-auto px-4 py-8">
        <div className="space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-foreground">User Profile</h1>
            <p className="text-muted-foreground">Manage your account settings and preferences.</p>
          </div>

          <UserProfile />
        </div>
      </main>
    </div>
  )
}

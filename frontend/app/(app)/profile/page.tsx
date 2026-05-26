import type { Metadata } from "next"
import { requireShopkeeper } from "@/lib/auth"

export const metadata: Metadata = { title: "Profile | Smart Grocery" }
import { PageHeader } from "@/components/shell/page-header"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ProfileForm } from "@/components/profile/profile-form"
import { ChangePasswordForm } from "@/components/profile/change-password-form"

export default async function ProfilePage() {
  const shopkeeper = await requireShopkeeper()

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile"
        description="Manage your account and password"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile details</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfileForm shopkeeper={shopkeeper} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm shopkeeper={shopkeeper} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

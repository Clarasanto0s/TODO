import { Suspense } from "react";
import { requireUserContext } from "@/lib/auth";
import AppShell from "../components/AppShell";
import { PageSkeleton } from "../components/PageSkeleton";
import ProfileView from "../components/ProfileView";

async function ProfileContent() {
  const { user, profile, avatarUrl } = await requireUserContext();

  return (
    <AppShell profile={profile} email={user.email} avatarUrl={avatarUrl}>
      <ProfileView
        profile={profile}
        email={user.email}
        initialAvatarUrl={avatarUrl}
      />
    </AppShell>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfileContent />
    </Suspense>
  );
}

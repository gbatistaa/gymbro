import type { Metadata } from "next";
import { ProfileScreen } from "@/features/profile/profile-screen";

export const metadata: Metadata = {
  title: "Profile",
};

// a tela só renderiza depois de o SessionGuard validar a sessão no cliente
export const instant = false;

export default function ProfilePage() {
  return <ProfileScreen />;
}

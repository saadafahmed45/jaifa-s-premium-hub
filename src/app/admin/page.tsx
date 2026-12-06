import { hasGoogleOAuth } from "@/auth";
import { AdminStudioClient } from "@/components/admin/AdminStudioClient";

export const metadata = {
  title: "Atelier Admin Studio",
  description: "Manage JAIFA Fashion collections, orders, and MongoDB image storage.",
};

export default function AdminPage() {
  const demoAuthEnabled = process.env.ENABLE_DEMO_AUTH !== "false";

  return (
    <AdminStudioClient
      googleEnabled={hasGoogleOAuth}
      demoAuthEnabled={demoAuthEnabled}
    />
  );
}

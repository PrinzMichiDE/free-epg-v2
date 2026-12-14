import { Suspense } from "react";
import AdminLoginPageClient from "./AdminLoginPageClient";
import { getServerT } from "@/lib/i18n/server";

export default async function AdminLoginPage() {
  const { t } = await getServerT();

  return (
    <Suspense fallback={<div className="p-12">{t("admin.login.loading")}</div>}>
      <AdminLoginPageClient />
    </Suspense>
  );
}

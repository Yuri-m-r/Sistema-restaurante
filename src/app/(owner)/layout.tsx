import type { PropsWithChildren } from "react";
import { ProtectedRoute } from "../../components/ProtectedRoute";
import { MainLayout } from "../../layouts/MainLayout";

export default function OwnerLayout({ children }: PropsWithChildren) {
  return (
    <ProtectedRoute access="owner">
      <MainLayout>{children}</MainLayout>
    </ProtectedRoute>
  );
}

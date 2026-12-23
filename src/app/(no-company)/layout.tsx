import type { PropsWithChildren } from "react";
import { ProtectedRoute } from "../../components/ProtectedRoute";

export default function NoCompanyLayout({ children }: PropsWithChildren) {
  return <ProtectedRoute access="no-company">{children}</ProtectedRoute>;
}

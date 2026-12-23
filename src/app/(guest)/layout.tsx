import type { PropsWithChildren } from "react";
import { ProtectedRoute } from "../../components/ProtectedRoute";

export default function GuestLayout({ children }: PropsWithChildren) {
  return <ProtectedRoute access="guest">{children}</ProtectedRoute>;
}

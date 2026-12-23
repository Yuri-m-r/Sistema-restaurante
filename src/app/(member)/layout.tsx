import type { PropsWithChildren } from "react";
import { ProtectedRoute } from "../../components/ProtectedRoute";

export default function MemberLayout({ children }: PropsWithChildren) {
  return <ProtectedRoute access="member">{children}</ProtectedRoute>;
}

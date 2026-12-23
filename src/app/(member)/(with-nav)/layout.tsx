import type { PropsWithChildren } from "react";
import { MainLayout } from "../../../layouts/MainLayout";

export default function WithNavLayout({ children }: PropsWithChildren) {
  return <MainLayout>{children}</MainLayout>;
}

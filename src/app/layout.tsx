import type { Metadata } from "next";
import type { PropsWithChildren } from "react";
//------------- Import context -------------
import { AuthProvider } from "../context/AuthProvider";

import "../index.css";

export const metadata: Metadata = {
  title: "Sistema-restaurante",
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <div id="root">
          <AuthProvider>{children}</AuthProvider>
        </div>
      </body>
    </html>
  );
}

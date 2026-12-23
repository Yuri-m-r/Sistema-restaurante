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
    <html lang="en">
      <body>
        {/* id="root": used by the print styles in index.css */}
        <div id="root">
          <AuthProvider>{children}</AuthProvider>
        </div>
      </body>
    </html>
  );
}

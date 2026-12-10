import type { ReactNode } from "react";

export const metadata = {
  title: "LinguaLayer",
  description: "Your language. Every conversation."
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: "Inter, Arial, sans-serif", background: "#f6f7fb", color: "#172033" }}>
        {children}
      </body>
    </html>
  );
}

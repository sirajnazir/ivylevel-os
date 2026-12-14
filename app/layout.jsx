import "./globals.css";
import "./strategy.css";
import "./operations.css";
import "./founder.css";

export const metadata = {
  title: "Ivylevel OS",
  description: "Strategy to outcomes, with AI and human judgment.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

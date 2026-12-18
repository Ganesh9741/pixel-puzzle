import "./globals.css";

export const metadata = {
  title: "8-PUZZLE",
  description: "A tiny 8-bit sliding tile puzzle",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

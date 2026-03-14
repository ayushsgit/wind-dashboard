import "./globals.css";

export const metadata = {
  title: "Wind Power Forecast Monitor | UK National Grid",
  description:
    "Interactive dashboard for monitoring UK national wind power generation forecasts vs actual generation. Data from Elexon BMRS.",
  keywords: "wind power, forecast, UK, BMRS, renewable energy, electricity generation",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}

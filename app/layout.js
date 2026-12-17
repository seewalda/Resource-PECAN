import { Montserrat } from "next/font/google";
import "./globals.css";
import "./i18n/config"; // Import i18n configuration
import LangUpdater from "./components/LangUpdater";

const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata = {
  title: "Resource PECAN",
  description: "Willkommen zur Netzwerk-Erstellung",
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body
        className={`${montserrat.variable} antialiased`}
      >
        <LangUpdater />
        {children}
      </body>
    </html>
  );
}

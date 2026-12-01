import type { Metadata } from "next";
import NotFoundContent from "@/components/site/NotFoundContent";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

// 404s raised inside the public site keep the header, footer and navigation.
export default function NotFound() {
  return <NotFoundContent />;
}

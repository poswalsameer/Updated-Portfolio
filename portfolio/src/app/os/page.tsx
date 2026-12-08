import type { Metadata } from "next"
import OsDesktop from "@/components/os/desktop"

export const metadata: Metadata = {
  title: "Sameer Poswal · OS",
  description: "Sameer Poswal's portfolio, presented as a classic desktop.",
}

export default function OsPage() {
  return <OsDesktop />
}

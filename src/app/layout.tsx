import type { Metadata } from "next";
import { StorageGate } from "@/components/StorageGate";
import "./globals.css";

export const metadata: Metadata = { title: "EduBoard", description: "Quadro branco digital para professores" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><StorageGate>{children}</StorageGate></body></html>;
}

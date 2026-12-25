"use client";
import { Moon } from "lucide-react";
import { useEffect } from "react";

export function ThemeToggle() {
  useEffect(() => {
    try { document.documentElement.classList.toggle("dark", localStorage.getItem("eduboard:theme") === "dark"); } catch {}
  }, []);
  const toggle = () => {
    const dark = document.documentElement.classList.toggle("dark");
    try { localStorage.setItem("eduboard:theme", dark ? "dark" : "light"); } catch {}
  };
  return <button onClick={toggle} aria-label="Alternar tema claro e escuro" title="Alternar tema" className="btn"><Moon size={18} /></button>;
}

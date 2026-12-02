"use client";

import Link from "next/link";
import { LayoutDashboard, Store } from "lucide-react";
import cn from "@/lib/cn";
import { useAuthUser } from "@/features/auth/hooks/useAuthUser";

type ViewSwitcherProps = {
  /** The view this button takes you to. */
  target: "admin" | "store";
  className?: string;
};

export default function ViewSwitcher({ target, className }: ViewSwitcherProps) {
  const { isAdmin, loading } = useAuthUser();

  // Customers and signed-out visitors never see this.
  if (loading || !isAdmin) return null;

  const toAdmin = target === "admin";
  const label = toAdmin ? "Admin view" : "Customer view";
  const Icon = toAdmin ? LayoutDashboard : Store;

  return (
    <Link
      href={toAdmin ? "/admin/dashboard" : "/shop"}
      aria-label={`Switch to ${label.toLowerCase()}`}
      className={cn(
        "inline-flex items-center gap-2 border border-foreground/30 px-3 py-2 text-[10px] uppercase tracking-widest whitespace-nowrap transition-colors hover:bg-foreground hover:text-background",
        className,
      )}
    >
      <Icon size={14} />
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
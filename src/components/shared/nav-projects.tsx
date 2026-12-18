"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"

export function NavProjects({
  projects,
}: {
  projects: {
    name: string
    url: string
    icon: React.ReactNode
    badge?: string
  }[]
}) {
  const pathName = usePathname();
  return (
    <SidebarGroup>
      <SidebarGroupLabel className="text-foreground/40">Navigations</SidebarGroupLabel>
      <SidebarMenu className="gap-1">
        {projects.map((item) => (
          <SidebarMenuItem key={item.name}>
            <SidebarMenuButton isActive={pathName === item.url} tooltip={item.name} render={<Link href={item.url} className="py-6" />}>
              {item.icon}
              <span>{item.name}</span>
              {item.badge && (
                <span className="ml-auto text-[9px] uppercase tracking-widest text-foreground/40 group-data-[collapsible=icon]:hidden">
                  {item.badge}
                </span>
              )}
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

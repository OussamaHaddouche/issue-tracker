import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "@/components/NavLink";
import {
  Sidebar,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const links = [
  { href: "/issues", label: "Issues" },
  { href: "/search", label: "Search" },
  { href: "/ask", label: "Ask" },
];

export function AppSidebar() {
  return (
    <Sidebar aria-label="Main">
      <SidebarHeader>My workspace</SidebarHeader>
      <SidebarMenu>
        {links.map(({ href, label }) => (
          <SidebarMenuItem key={href}>
            {/* The pathname is request data: prerender the plain link, stream in the active state. */}
            <Suspense
              fallback={
                <SidebarMenuButton render={<Link href={href} />}>
                  {label}
                </SidebarMenuButton>
              }
            >
              <NavLink href={href}>{label}</NavLink>
            </Suspense>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </Sidebar>
  );
}

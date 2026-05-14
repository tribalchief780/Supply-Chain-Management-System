import { useAuth } from "@/lib/auth";
import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  MessageSquare,
  LogOut,
  Archive,
  Menu
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useState } from "react";

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  if (!user) return <>{children}</>;

  const adminNav = [
    { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Products", href: "/admin/products", icon: Package },
    { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Feedback", href: "/admin/feedback", icon: MessageSquare },
  ];

  const dealerNav = [
    { label: "Dashboard", href: "/dealer/dashboard", icon: LayoutDashboard },
    { label: "Inventory", href: "/dealer/inventory", icon: Archive },
    { label: "Orders", href: "/dealer/orders", icon: ShoppingCart },
  ];

  const clientNav = [
    { label: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
    { label: "Products", href: "/client/products", icon: Package },
    { label: "Orders", href: "/client/orders", icon: ShoppingCart },
    { label: "Feedback", href: "/client/feedback", icon: MessageSquare },
  ];

  const navItems = user.role === "admin" ? adminNav : user.role === "dealer" ? dealerNav : clientNav;

  const NavLinks = () => (
    <>
      {navItems.map((item) => (
        <Link key={item.href} href={item.href}>
          <Button
            variant={location === item.href ? "secondary" : "ghost"}
            className="w-full justify-start mb-1"
            onClick={() => setMobileOpen(false)}
          >
            <item.icon className="mr-2 h-4 w-4" />
            {item.label}
          </Button>
        </Link>
      ))}
    </>
  );

  return (
    <div className="min-h-[100dvh] flex w-full bg-background">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r bg-card">
        <div className="p-4 border-b h-16 flex items-center">
          <div className="font-bold text-xl tracking-tight text-primary flex items-center gap-2">
            <Package className="h-6 w-6" />
            SCMS
          </div>
        </div>
        <div className="p-4 flex-1">
          <NavLinks />
        </div>
        <div className="p-4 border-t">
          <div className="mb-4 px-2">
            <p className="text-sm font-medium leading-none">{user.name}</p>
            <p className="text-xs text-muted-foreground capitalize mt-1">{user.role}</p>
          </div>
          <Button variant="outline" className="w-full justify-start text-destructive hover:text-destructive hover:bg-destructive/10" onClick={logout}>
            <LogOut className="mr-2 h-4 w-4" />
            Log out
          </Button>
        </div>
      </aside>

      {/* Mobile Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="md:hidden h-16 border-b bg-card flex items-center px-4 justify-between">
          <div className="font-bold text-xl tracking-tight text-primary flex items-center gap-2">
            <Package className="h-6 w-6" />
            SCMS
          </div>
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-64 p-0 flex flex-col">
              <div className="p-4 border-b h-16 flex items-center">
                <div className="font-bold text-xl tracking-tight text-primary flex items-center gap-2">
                  <Package className="h-6 w-6" />
                  SCMS
                </div>
              </div>
              <div className="p-4 flex-1">
                <NavLinks />
              </div>
              <div className="p-4 border-t">
                <div className="mb-4 px-2">
                  <p className="text-sm font-medium leading-none">{user.name}</p>
                  <p className="text-xs text-muted-foreground capitalize mt-1">{user.role}</p>
                </div>
                <Button variant="outline" className="w-full justify-start text-destructive" onClick={logout}>
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </Button>
              </div>
            </SheetContent>
          </Sheet>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

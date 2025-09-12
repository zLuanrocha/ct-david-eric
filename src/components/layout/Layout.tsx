
import { ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface LayoutProps {
  children: ReactNode;
  title: string;
}

export function Layout({ children, title }: LayoutProps) {
  const isMobile = useIsMobile();

  return (
    <div className="flex h-screen bg-ctdavid-dark">
      <Sidebar />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={title} />
        
        <main className={cn(
          "flex-1 overflow-y-auto p-6",
          isMobile && "pb-20" // Add padding at the bottom for mobile to account for the bottom nav
        )}>
          {children}
        </main>
      </div>
    </div>
  );
}

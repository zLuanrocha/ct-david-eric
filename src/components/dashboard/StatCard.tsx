
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: { value: number; up: boolean };
  className?: string;
}

export function StatCard({ title, value, icon, trend, className }: StatCardProps) {
  return (
    <div className={cn("card-stats", className)}>
      <div className="flex justify-between items-start">
        <div>
          <p className="text-ctdavid-light-gray text-sm">{title}</p>
          <h3 className="text-2xl font-bold mt-1">{value}</h3>
          {trend && (
            <div className="flex items-center mt-2">
              <span className={cn(
                "text-xs",
                trend.up ? "text-green-500" : "text-ctdavid-red"
              )}>
                {trend.up ? "+" : "-"}{trend.value}%
              </span>
              <span className="text-xs text-ctdavid-light-gray ml-1">vs. mês anterior</span>
            </div>
          )}
        </div>
        <div className="p-2 bg-ctdavid-red/20 rounded-md">
          {icon}
        </div>
      </div>
    </div>
  );
}

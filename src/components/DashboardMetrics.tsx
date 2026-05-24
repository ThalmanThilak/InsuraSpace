import React from "react";
import { Users, ClipboardList, Target, TrendingUp } from "lucide-react";

export function DashboardMetrics() {
  const metrics = [
    {
      title: "Active Expat Portfolios",
      value: "142",
      badge: "+12.4% MoM",
      badgeType: "success",
      subtext: "Managed client accounts",
      icon: Users,
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      title: "Pending Claims Triage",
      value: "5",
      badge: "98.2% Resolved",
      badgeType: "info",
      subtext: "Awaiting condition match",
      icon: ClipboardList,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      title: "Relocation Conversion",
      value: "87.5%",
      badge: "Target: 85%",
      badgeType: "success",
      subtext: "Moving checklist completions",
      icon: Target,
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      title: "Campaign Engagement",
      value: "64.2%",
      badge: "+4.1% vs Q1",
      badgeType: "success",
      subtext: "Average outreach open rate",
      icon: TrendingUp,
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 font-sans">
      {metrics.map((m, i) => {
        const Icon = m.icon;
        const isSuccess = m.badgeType === "success";
        return (
          <div
            key={i}
            className="bg-white rounded-xl border border-slate-200/80 p-5 shadow-xs flex flex-col justify-between hover:shadow-md hover:border-slate-300/80 transition-all duration-300 group"
          >
            <div className="flex items-start justify-between">
              <div className="space-y-1 text-left">
                <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block">
                  {m.title}
                </span>
                <span className="text-2xl font-black text-slate-800 tracking-tight leading-none">
                  {m.value}
                </span>
              </div>
              <div
                className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-all duration-300 group-hover:scale-105 shrink-0 ${m.color}`}
              >
                <Icon className="w-5 h-5" />
              </div>
            </div>
            
            <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-50 select-none">
              <span
                className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-full border leading-none ${
                  isSuccess
                    ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                    : "bg-blue-50 text-blue-700 border-blue-100"
                }`}
              >
                {m.badge}
              </span>
              <span className="text-[10px] text-slate-400 font-medium truncate">
                {m.subtext}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

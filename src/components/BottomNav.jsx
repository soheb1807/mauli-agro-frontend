import React from "react";
import { NavLink } from "react-router-dom";
import { Home, PlusCircle, Users, Fuel, Settings } from "lucide-react";

export default function BottomNav() {
  const tabs = [
    { path: "/", label: "मुख्य पान", icon: Home },
    { path: "/add-work", label: "+ काम", icon: PlusCircle },
    { path: "/clients", label: "खाते", icon: Users },
    { path: "/expenses", label: "डिझेल/खर्च", icon: Fuel },
    { path: "/setup", label: "सेटअप", icon: Settings },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-200 px-1 py-1.5 flex justify-around items-center shadow-lg">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-1.5 px-3 rounded-xl text-[11px] font-semibold transition-all ${
                isActive
                  ? "text-emerald-700 bg-emerald-50"
                  : "text-gray-500 hover:text-gray-800"
              }`
            }
          >
            <Icon className="w-5 h-5" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </div>
  );
}

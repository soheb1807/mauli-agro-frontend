import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  Tractor,
  LogOut,
  LayoutDashboard,
  PlusCircle,
  Users,
  Fuel,
  Settings,
} from "lucide-react";

export default function Navbar() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("mauli_token");
    setDrawerOpen(false);
    navigate("/login");
  };

  const navLinks = [
    { path: "/", label: "मुख्य पान (Dashboard)", icon: LayoutDashboard },
    { path: "/add-work", label: "नवीन काम नोंद (+ Work)", icon: PlusCircle },
    { path: "/clients", label: "शेतकरी खाते (Khata)", icon: Users },
    { path: "/expenses", label: "डिझेल व दुरुस्ती खर्च", icon: Fuel },
    { path: "/setup", label: "ट्रॅक्टर, ड्रायव्हर व दर सेटअप", icon: Settings },
  ];

  return (
    <>
      <nav
        className="sticky top-0 z-40 bg-white border-b border-gray-200 px-4 py-3 flex items-center justify-between shadow-xs"
        style={{ fontFamily: "'Poppins', 'Noto Sans Devanagari', sans-serif" }}
      >
        <div className="flex items-center gap-2.5">
          <div className="bg-emerald-700 p-2 rounded-xl shadow-xs">
            <Tractor className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900 leading-tight">
              माऊली ॲग्रो
            </h1>
            <p className="text-[11px] font-medium text-emerald-700">
              ट्रॅक्टर जमा-खर्च व उधारी हिशोब
            </p>
          </div>
        </div>

        <button
          onClick={() => setDrawerOpen(true)}
          className="p-2.5 rounded-xl bg-gray-100 text-gray-800 hover:bg-emerald-50 hover:text-emerald-700 transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>
      </nav>

      {/* Right-sliding drawer without lingering overlay */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-[82%] bg-white h-full shadow-2xl p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-gray-200">
                <div className="flex items-center gap-2">
                  <Tractor className="w-5 h-5 text-emerald-700" />
                  <span className="text-base font-bold text-gray-900">
                    माऊली ॲग्रो मेनू
                  </span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg bg-gray-100 text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="mt-4 flex flex-col gap-1.5">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={() => setDrawerOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-medium transition-all ${
                          isActive
                            ? "bg-emerald-700 text-white shadow-sm font-semibold"
                            : "text-gray-700 hover:bg-emerald-50"
                        }`
                      }
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-red-50 text-red-600 border border-red-200 font-semibold text-sm hover:bg-red-100"
            >
              <LogOut className="w-4 h-4" /> बाहेर पडा (Logout)
            </button>
          </div>
        </div>
      )}
    </>
  );
}

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import {
  Plus,
  IndianRupee,
  Fuel,
  Tractor,
  AlertTriangle,
  Bell,
  Wallet,
} from "lucide-react";

const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [filter, setFilter] = useState("all"); // 'today' | 'month' | 'all'
  const [loading, setLoading] = useState(true);

  const fetchDashboard = async (selectedFilter) => {
    setLoading(true);
    try {
      let query = "";
      const now = new Date();
      if (selectedFilter === "today") {
        const todayStr = now.toISOString().split("T")[0];
        query = `?startDate=${todayStr}&endDate=${todayStr}`;
      } else if (selectedFilter === "month") {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
          .toISOString()
          .split("T")[0];
        const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
          .toISOString()
          .split("T")[0];
        query = `?startDate=${firstDay}&endDate=${lastDay}`;
      }
      const res = await API.get(`/dashboard${query}`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard(filter);
  }, [filter]);

  if (loading || !data) {
    return (
      <div className="p-8 text-center text-gray-500 text-sm font-medium">
        माहिती लोड होत आहे...
      </div>
    );
  }

  const { summary, tractorStats, alerts = [] } = data;

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto space-y-5">
      {/* Servicing & Insurance Reminders */}
      {alerts.length > 0 && (
        <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3.5 space-y-1">
          <div className="flex items-center gap-1.5 text-amber-800 font-bold text-xs">
            <Bell className="w-4 h-4 text-amber-600" /> महत्त्वाची सूचना
          </div>
          {alerts.map((msg, i) => (
            <p key={i} className="text-xs text-amber-900 font-medium">
              - {msg}
            </p>
          ))}
        </div>
      )}

      {/* ==================== भाग 1: शेतकरी उधारी व ॲडव्हान्स ==================== */}
      <div className="bg-emerald-900 text-white rounded-3xl p-5 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-emerald-200 uppercase tracking-wide">
            १. शेतकरी उधारी खाते (एकूण)
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Link
            to="/clients"
            className="bg-white/10 hover:bg-white/15 p-3.5 rounded-2xl transition-all"
          >
            <p className="text-[11px] text-emerald-200">येणे बाकी (उधार)</p>
            <p className="text-2xl font-bold text-amber-300 mt-1">
              ₹ {formatINR(summary.totalPendingBaaki)}
            </p>
            <p className="text-[10px] text-emerald-200 mt-1">यादी पहा →</p>
          </Link>

          <Link
            to="/clients"
            className="bg-white/10 hover:bg-white/15 p-3.5 rounded-2xl transition-all"
          >
            <p className="text-[11px] text-emerald-200">ॲडव्हान्स शिल्लक</p>
            <p className="text-2xl font-bold text-emerald-300 mt-1">
              ₹ {formatINR(summary.totalAdvance)}
            </p>
            <p className="text-[10px] text-emerald-200 mt-1">खाते पहा →</p>
          </Link>
        </div>

        {/* 3 Quick Action Buttons */}
        <div className="grid grid-cols-3 gap-2 pt-1">
          <Link
            to="/add-work"
            className="bg-amber-400 hover:bg-amber-300 text-gray-950 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" /> काम नोंद
          </Link>
          <Link
            to="/clients"
            className="bg-white/15 hover:bg-white/25 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
          >
            <IndianRupee className="w-3.5 h-3.5" /> पैसे जमा
          </Link>
          <Link
            to="/expenses"
            className="bg-white/15 hover:bg-white/25 text-white py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1"
          >
            <Fuel className="w-3.5 h-3.5" /> डिझेल/खर्च
          </Link>
        </div>
      </div>

      {/* Period Filter Tabs */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-gray-200 shadow-2xs">
        {[
          { id: "today", label: "आजचा हिशोब" },
          { id: "month", label: "हा महिना" },
          { id: "all", label: "एकूण सर्व" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all ${
              filter === tab.id ? "bg-emerald-700 text-white" : "text-gray-500"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ==================== भाग 2: कमाई, खर्च आणि नफा ==================== */}
      <div className="bg-white border border-gray-200 rounded-3xl p-4 shadow-2xs space-y-3">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide border-b border-gray-100 pb-2">
          २. जमा-खर्च आणि निव्वळ नफा
        </h3>

        {/* Step A: Total Billing (Income) */}
        <div className="flex justify-between items-center bg-emerald-50 border border-emerald-200 px-3.5 py-3 rounded-2xl">
          <div>
            <p className="text-xs font-bold text-emerald-950">
              एकूण कामाचे बिल (A)
            </p>
            <p className="text-[10px] text-emerald-700">
              या कालावधीत झालेले एकूण काम
            </p>
          </div>
          <span className="text-lg font-bold text-emerald-700">
            ₹ {formatINR(summary.totalBilling)}
          </span>
        </div>

        {/* Step B: All 3 Expenses */}
        <div className="bg-red-50/40 border border-red-100 rounded-2xl p-3.5 space-y-2">
          <p className="text-[11px] font-bold text-gray-700">
            एकूण खर्च तपशील (B):
          </p>

          <div className="flex justify-between text-xs text-gray-700">
            <span>• डिझेल खर्च ({summary.totalDieselLiters} लिटर)</span>
            <span className="font-semibold text-red-600">
              ₹ {formatINR(summary.totalDiesel)}
            </span>
          </div>

          <div className="flex justify-between text-xs text-gray-700">
            <span>• ट्रॅक्टर दुरुस्ती व पार्ट्स</span>
            <span className="font-semibold text-red-600">
              ₹ {formatINR(summary.totalMaintenance)}
            </span>
          </div>

          <div className="flex justify-between text-xs text-gray-700">
            <span>• ड्रायव्हर पगार / उचल</span>
            <span className="font-semibold text-red-600">
              ₹ {formatINR(summary.totalSalaryPaid)}
            </span>
          </div>

          <div className="flex justify-between text-xs font-bold text-red-700 border-t border-red-200/70 pt-2">
            <span>एकूण खर्च (B)</span>
            <span>- ₹ {formatINR(summary.totalExpense)}</span>
          </div>
        </div>

        {/* Step C: Net Profit (A - B) */}
        <div
          className={`flex justify-between items-center p-4 rounded-2xl ${
            summary.netProfit >= 0
              ? "bg-emerald-700 text-white"
              : "bg-red-600 text-white"
          }`}
        >
          <div>
            <p className="text-sm font-bold">
              {summary.netProfit >= 0
                ? "निव्वळ नफा (A - B)"
                : "निव्वळ तोटा (A - B)"}
            </p>
            <p className="text-[11px] opacity-85">एकूण बिल वजा एकूण खर्च</p>
          </div>
          <span className="text-2xl font-bold">
            ₹ {formatINR(summary.netProfit)}
          </span>
        </div>

        {/* Cash in Hand Info */}
        <div className="flex justify-between items-center bg-gray-50 border border-gray-200 px-3.5 py-2.5 rounded-xl text-xs">
          <span className="flex items-center gap-1.5 text-gray-600 font-medium">
            <Wallet className="w-4 h-4 text-emerald-700" /> या कालावधीत हातात
            रोख जमा:
          </span>
          <span className="font-bold text-gray-900">
            ₹ {formatINR(summary.totalCashReceived)}
          </span>
        </div>
      </div>

      {/* ==================== भाग 3: प्रत्येक ट्रॅक्टरचा हिशोब ==================== */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5 px-1">
          <Tractor className="w-4 h-4 text-emerald-700" /> ३. प्रत्येक
          ट्रॅक्टरचा स्वतंत्र हिशोब
        </h3>

        {tractorStats.map((t) => (
          <div
            key={t.tractorId}
            className="bg-white border border-gray-200 rounded-2xl p-4 shadow-2xs space-y-3"
          >
            <div className="flex justify-between items-center border-b border-gray-100 pb-2">
              <div>
                <h4 className="font-bold text-gray-900 text-sm">{t.name}</h4>
                <p className="text-[11px] text-gray-500">
                  {t.number} • काम:{" "}
                  {t.totalHoursWork > 0 && `${t.totalHoursWork} तास`}
                  {t.totalHoursWork > 0 && t.totalAcresWork > 0 && " + "}
                  {t.totalAcresWork > 0 && `${t.totalAcresWork} एकर`}
                  {t.hours === 0 && "0 तास"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-500">ट्रॅक्टर नफा</p>
                <p
                  className={`text-base font-bold ${t.profit >= 0 ? "text-emerald-700" : "text-red-600"}`}
                >
                  ₹ {formatINR(t.profit)}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-xs text-center">
              <div className="bg-emerald-50 p-2 rounded-xl">
                <p className="text-gray-500 text-[10px]">कमाई</p>
                <p className="font-bold text-emerald-700 mt-0.5">
                  ₹ {formatINR(t.income)}
                </p>
              </div>
              <div className="bg-red-50 p-2 rounded-xl">
                <p className="text-gray-500 text-[10px]">
                  डिझेल ({t.dieselLiters} L)
                </p>
                <p className="font-bold text-red-600 mt-0.5">
                  ₹ {formatINR(t.dieselAmt)}
                </p>
              </div>
              <div className="bg-amber-50 p-2 rounded-xl">
                <p className="text-gray-500 text-[10px]">दुरुस्ती</p>
                <p className="font-bold text-amber-700 mt-0.5">
                  ₹ {formatINR(t.maintAmt)}
                </p>
              </div>
            </div>

            <div className="pt-1 border-t border-gray-100 space-y-1">
              <div className="flex justify-between items-center text-[11px] text-gray-600">
                <span>
                  डिझेल सरासरी:{" "}
                  <strong className="text-gray-900">
                    {t.avgDieselPerUnit} लिटर / युनिट
                  </strong>
                </span>
                {t.isHighDiesel && (
                  <span className="flex items-center gap-1 text-red-600 font-bold bg-red-50 px-2 py-0.5 rounded-md">
                    <AlertTriangle className="w-3.5 h-3.5" /> जास्त डिझेल!
                  </span>
                )}
              </div>
              <p className="text-[10px] text-gray-400">
                सेट मर्यादा: 1 तास = {t.dieselPerHour} L | 1 एकर ={" "}
                {t.dieselPerAcre} L
                {t.hours > 0 && ` (कमाल मर्यादा: ${t.expectedMaxDiesel} L)`}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

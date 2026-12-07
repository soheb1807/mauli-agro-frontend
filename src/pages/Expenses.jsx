import React, { useState, useEffect } from "react";
import API from "../api/axios";
import { Fuel, Wrench, Trash2 } from "lucide-react";

export default function Expenses() {
  const [activeTab, setActiveTab] = useState("Diesel");
  const [tractors, setTractors] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [filterDate, setFilterDate] = useState("");
  const [filterTractor, setFilterTractor] = useState("");

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    tractorId: "",
    liters: "",
    amount: "",
    description: "",
  });

  const loadData = async () => {
    const tRes = await API.get("/tractors");
    setTractors(tRes.data);

    let query = `?category=${activeTab}`;
    if (filterTractor) query += `&tractorId=${filterTractor}`;
    if (filterDate) query += `&startDate=${filterDate}&endDate=${filterDate}`;

    const eRes = await API.get(`/expenses${query}`);
    setExpenses(eRes.data);
  };

  useEffect(() => {
    loadData();
  }, [activeTab, filterDate, filterTractor]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await API.post("/expenses", {
        ...form,
        category: activeTab,
        liters: activeTab === "Diesel" ? Number(form.liters) : 0,
        amount: Number(form.amount),
      });
      setForm({
        date: new Date().toISOString().split("T")[0],
        tractorId: "",
        liters: "",
        amount: "",
        description: "",
      });
      loadData();
    } catch (err) {
      alert(err.response?.data?.error || "चूक झाली");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("ही खर्चाची नोंद रद्द करायची आहे का?")) return;
    await API.delete(`/expenses/${id}`);
    loadData();
  };

  const totalAmount = expenses.reduce((s, e) => s + e.amount, 0);
  const totalLiters = expenses.reduce((s, e) => s + (e.liters || 0), 0);

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto space-y-4">
      <div className="grid grid-cols-2 gap-2 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-2xs">
        <button
          onClick={() => setActiveTab("Diesel")}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "Diesel"
              ? "bg-emerald-700 text-white shadow-xs"
              : "text-gray-500"
          }`}
        >
          <Fuel className="w-4 h-4" /> डिझेल नोंद (Diesel)
        </button>
        <button
          onClick={() => setActiveTab("Maintenance")}
          className={`py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
            activeTab === "Maintenance"
              ? "bg-emerald-700 text-white shadow-xs"
              : "text-gray-500"
          }`}
        >
          <Wrench className="w-4 h-4" /> दुरुस्ती खर्च (Maint.)
        </button>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white border border-gray-200 p-4 rounded-3xl space-y-3 shadow-2xs"
      >
        <h3 className="text-sm font-bold text-gray-900">
          {activeTab === "Diesel"
            ? "+ नवीन डिझेल नोंद करा"
            : "+ नवीन दुरुस्ती / पार्ट्स खर्च"}
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              तारीख
            </label>
            <input
              type="date"
              required
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-xs text-gray-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              ट्रॅक्टर निवडा *
            </label>
            <select
              required
              value={form.tractorId}
              onChange={(e) => setForm({ ...form, tractorId: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-xs text-gray-900"
            >
              <option value="">-- निवडा --</option>
              {tractors.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          {activeTab === "Diesel" && (
            <div>
              <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                डिझेल (लिटर) *
              </label>
              <input
                type="number"
                step="0.1"
                required
                placeholder="उदा. 20"
                value={form.liters}
                onChange={(e) => setForm({ ...form, liters: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900"
              />
            </div>
          )}

          <div className={activeTab === "Maintenance" ? "col-span-2" : ""}>
            <label className="block text-[11px] font-semibold text-gray-600 mb-1">
              एकूण रक्कम ₹ *
            </label>
            <input
              type="number"
              required
              placeholder="उदा. 1800"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-sm text-gray-900"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-semibold text-gray-600 mb-1">
            {activeTab === "Diesel"
              ? "पंपचे नाव / ड्रायव्हर नाव"
              : "दुरुस्ती तपशील (उदा. ऑईल चेंज, टायर)"}
          </label>
          <input
            type="text"
            placeholder={
              activeTab === "Diesel"
                ? "उदा. HP पंप - राजू"
                : "उदा. इंजिन ऑईल व फिल्टर"
            }
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-xs text-gray-900"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs shadow-xs"
        >
          जतन करा (Save)
        </button>
      </form>

      {/* Filters & Summary */}
      <div className="bg-white border border-gray-200 p-3.5 rounded-2xl space-y-3 shadow-2xs">
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900"
          />
          <select
            value={filterTractor}
            onChange={(e) => setFilterTractor(e.target.value)}
            className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs text-gray-900"
          >
            <option value="">सर्व ट्रॅक्टर</option>
            {tractors.map((t) => (
              <option key={t._id} value={t._id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-between items-center pt-1 text-xs">
          <span className="text-gray-600">
            एकूण नोंद:{" "}
            <strong className="text-gray-900">{expenses.length}</strong>
            {activeTab === "Diesel" && ` (${totalLiters} लिटर)`}
          </span>
          <span className="text-sm font-bold text-red-600">
            एकूण: ₹ {totalAmount}
          </span>
        </div>
      </div>

      {/* Expense List */}
      <div className="space-y-2">
        {expenses.map((item) => (
          <div
            key={item._id}
            className="bg-white border border-gray-200 p-3.5 rounded-2xl flex justify-between items-center shadow-2xs"
          >
            <div>
              <p className="text-xs font-bold text-gray-900">
                {item.tractor?.name}{" "}
                {item.liters > 0 ? `• ${item.liters} लिटर` : ""}
              </p>
              <p className="text-[11px] text-gray-500">
                {new Date(item.date).toLocaleDateString("en-GB")}{" "}
                {item.description ? `• ${item.description}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-red-600">
                ₹ {item.amount}
              </span>
              <button
                onClick={() => handleDelete(item._id)}
                className="p-1.5 text-gray-400 hover:text-red-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

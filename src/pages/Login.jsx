import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { Tractor } from "lucide-react";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isRegister) {
        await API.post("/auth/register", form);
        alert("Admin खाते तयार झाले! आता लॉगिन करा.");
        setIsRegister(false);
      } else {
        const { data } = await API.post("/auth/login", {
          phone: form.phone,
          password: form.password,
        });
        localStorage.setItem("mauli_token", data.token);
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "काहीतरी चूक झाली आहे");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f4] flex flex-col justify-center px-5">
      <div className="max-w-md w-full mx-auto bg-white border border-gray-200 rounded-3xl p-7 shadow-lg">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="bg-emerald-700 p-4 rounded-2xl shadow-md mb-3">
            <Tractor className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">माऊली ॲग्रो</h1>
          <p className="text-xs font-medium text-emerald-700 mt-1">
            ट्रॅक्टर जमा-खर्च व उधारी व्यवस्थापन
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 text-xs font-medium p-3 rounded-xl mb-4 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1">
                मालकाचे नाव (Admin Name)
              </label>
              <input
                type="text"
                required
                placeholder="उदा. राजेश पाटील"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:border-emerald-600"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              मोबाईल नंबर
            </label>
            <input
              type="tel"
              required
              placeholder="98XXXXXXXX"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              पासवर्ड (Password)
            </label>
            <input
              type="password"
              required
              placeholder="••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-4 py-3 text-sm text-gray-900 focus:outline-none focus:border-emerald-600"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl text-sm shadow-md transition-colors"
          >
            {loading
              ? "थांबा..."
              : isRegister
                ? "नवीन खाते तयार करा"
                : "लॉगिन करा"}
          </button>
        </form>

        <button
          onClick={() => setIsRegister(!isRegister)}
          className="w-full text-center text-xs font-medium text-gray-500 hover:text-emerald-700 mt-5"
        >
          {isRegister
            ? "आधीच खाते आहे? लॉगिन करा"
            : "पहिलेदाच वापरत आहात? नवीन Admin नोंदणी करा"}
        </button>
      </div>
    </div>
  );
}

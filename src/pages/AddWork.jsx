import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { openFreeSMS, openFreeWhatsApp } from "../utils/smsLauncher";
import { Send, CheckCircle2, MessageCircle, UserPlus, X } from "lucide-react";

export default function AddWork() {
  const navigate = useNavigate();
  const [clients, setClients] = useState([]);
  const [tractors, setTractors] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [rates, setRates] = useState([]);

  const [form, setForm] = useState({
    date: new Date().toISOString().split("T")[0],
    clientId: "",
    tractorId: "",
    workerId: "",
    serviceType: "",
    hoursOrUnits: "",
    rate: "",
    paidNow: "",
    workerCommission: "",
    note: "",
  });

  const [quickClientModal, setQuickClientModal] = useState(false);
  const [newFarmer, setNewFarmer] = useState({
    name: "",
    phone: "",
    village: "",
  });
  const [smsModal, setSmsModal] = useState(null);
  const [loading, setLoading] = useState(false);

  // Dynamic services list directly from database (Setup -> कामाचे दर)
  const services = rates.map((r) => r.serviceName);

  // Get dynamic unit label ("तास" or "एकर") for currently selected service
  const selectedServiceRate = rates.find(
    (r) => r.serviceName === form.serviceType,
  );
  const currentUnitLabel = selectedServiceRate?.unitLabel || "तास / एकर";

  const loadAll = async () => {
    try {
      const [cRes, tRes, wRes, rRes] = await Promise.all([
        API.get("/clients"),
        API.get("/tractors"),
        API.get("/workers"),
        API.get("/rates"),
      ]);
      setClients(cRes.data);
      setTractors(tRes.data);
      setWorkers(wRes.data);
      setRates(rRes.data);

      // Default to first service from database
      if (rRes.data.length > 0) {
        setForm((prev) => ({
          ...prev,
          serviceType: prev.serviceType || rRes.data[0].serviceName,
          rate: prev.rate || rRes.data[0].defaultRate,
        }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleServiceChange = (serviceName) => {
    const matchedRate = rates.find((r) => r.serviceName === serviceName);
    setForm({
      ...form,
      serviceType: serviceName,
      rate: matchedRate ? matchedRate.defaultRate : "",
    });
  };

  const handleWorkerChange = (wId, hoursVal = form.hoursOrUnits) => {
    const selectedWorker = workers.find((w) => w._id === wId);
    const autoComm =
      selectedWorker && hoursVal
        ? selectedWorker.commissionPerHour * Number(hoursVal)
        : "";
    setForm({
      ...form,
      workerId: wId,
      hoursOrUnits: hoursVal,
      workerCommission: autoComm,
    });
  };

  const handleQuickAddFarmer = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post("/clients", newFarmer);
      await loadAll();
      setForm({ ...form, clientId: data._id });
      setNewFarmer({ name: "", phone: "", village: "" });
      setQuickClientModal(false);
    } catch (err) {
      alert(err.response?.data?.error || "शेतकरी जोडताना चूक झाली");
    }
  };

  const totalBill = (Number(form.hoursOrUnits) || 0) * (Number(form.rate) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.serviceType) {
      alert("कृपया कामाचा प्रकार निवडा");
      return;
    }
    setLoading(true);
    try {
      const { data } = await API.post("/works", {
        ...form,
        paidNow: Number(form.paidNow) || 0,
        workerCommission: Number(form.workerCommission) || 0,
      });
      setSmsModal(data.smsData);
    } catch (err) {
      alert(err.response?.data?.error || "नोंद करताना चूक झाली");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto">
      <h2 className="text-lg font-bold text-gray-900 mb-3">
        + नवीन कामाची नोंद करा
      </h2>

      <form
        onSubmit={handleSubmit}
        className="space-y-3.5 bg-white border border-gray-200 p-4 rounded-3xl shadow-xs"
      >
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            तारीख
          </label>
          <input
            type="date"
            required
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
          />
        </div>

        {/* Client Dropdown + Inline Quick Add Button */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            शेतकऱ्याचे नाव *
          </label>
          <div className="flex gap-2">
            <select
              required
              value={form.clientId}
              onChange={(e) => setForm({ ...form, clientId: e.target.value })}
              className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-3 text-sm text-gray-900"
            >
              <option value="">-- शेतकरी निवडा --</option>
              {clients.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} ({c.village || c.phone})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setQuickClientModal(true)}
              className="bg-emerald-700 text-white px-3.5 rounded-xl flex items-center justify-center shadow-xs"
              title="नवीन शेतकरी जोडा"
            >
              <UserPlus className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              ट्रॅक्टर निवडा *
            </label>
            <select
              required
              value={form.tractorId}
              onChange={(e) => setForm({ ...form, tractorId: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-900"
            >
              <option value="">-- ट्रॅक्टर --</option>
              {tractors.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              ड्रायव्हर *
            </label>
            <select
              required
              value={form.workerId}
              onChange={(e) => handleWorkerChange(e.target.value)}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-900"
            >
              <option value="">-- ड्रायव्हर --</option>
              {workers.map((w) => (
                <option key={w._id} value={w._id}>
                  {w.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 mb-1">
            कामाचा प्रकार *
          </label>
          <select
            required
            value={form.serviceType}
            onChange={(e) => handleServiceChange(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-3 text-sm text-gray-900"
          >
            {services.length === 0 ? (
              <option value="">-- आधी सेटअप मध्ये जाऊन काम जोडा --</option>
            ) : (
              services.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))
            )}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              {currentUnitLabel} *
            </label>
            <input
              type="number"
              step="0.1"
              required
              placeholder="उदा. 2.5"
              value={form.hoursOrUnits}
              onChange={(e) =>
                handleWorkerChange(form.workerId, e.target.value)
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              दर (प्रति {currentUnitLabel} ₹) *
            </label>
            <input
              type="number"
              required
              placeholder="उदा. 1000"
              value={form.rate}
              onChange={(e) => setForm({ ...form, rate: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
            />
          </div>
        </div>

        {/* Auto Total Bill Banner */}
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex justify-between items-center">
          <span className="text-xs font-semibold text-emerald-900">
            कामाचे एकूण बिल:
          </span>
          <span className="text-2xl font-bold text-emerald-800">
            ₹ {totalBill}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              आत्ता किती मिळाले ₹
            </label>
            <input
              type="number"
              placeholder="नसल्यास 0"
              value={form.paidNow}
              onChange={(e) => setForm({ ...form, paidNow: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              ड्रायव्हर कमिशन ₹
            </label>
            <input
              type="number"
              placeholder="उदा. 200"
              value={form.workerCommission}
              onChange={(e) =>
                setForm({ ...form, workerCommission: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3.5 rounded-xl text-sm shadow-md mt-2"
        >
          {loading ? "जतन होत आहे..." : "जतन करा (Save)"}
        </button>
      </form>

      {/* Inline Quick Add Farmer Modal */}
      {quickClientModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form
            onSubmit={handleQuickAddFarmer}
            className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl"
          >
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-gray-900 text-base">
                नवीन शेतकरी जोडा
              </h3>
              <button type="button" onClick={() => setQuickClientModal(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="शेतकऱ्याचे नाव *"
              value={newFarmer.name}
              onChange={(e) =>
                setNewFarmer({ ...newFarmer, name: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="मोबाईल नंबर *"
              value={newFarmer.phone}
              onChange={(e) =>
                setNewFarmer({ ...newFarmer, phone: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="गाव"
              value={newFarmer.village}
              onChange={(e) =>
                setNewFarmer({ ...newFarmer, village: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm"
            >
              जतन करा
            </button>
          </form>
        </div>
      )}

      {/* Free SMS & WhatsApp Receipt Popup */}
      {smsModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="font-bold text-base">कामाची नोंद जतन झाली!</h3>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-2xl text-xs text-gray-800 leading-relaxed border border-gray-200">
              {smsModal.text}
            </div>

            <button
              onClick={() => {
                openFreeSMS(smsModal.phone, smsModal.text);
                setSmsModal(null);
                navigate("/");
              }}
              className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> SMS पाठवा (Free)
            </button>

            <button
              onClick={() => {
                openFreeWhatsApp(smsModal.phone, smsModal.text);
                setSmsModal(null);
                navigate("/");
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp वर पावती पाठवा
            </button>

            <button
              onClick={() => {
                setSmsModal(null);
                navigate("/");
              }}
              className="w-full text-center text-xs font-medium text-gray-500 py-1"
            >
              मेसेज न पाठवता पुढे जा
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
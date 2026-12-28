import React, { useState, useEffect } from "react";
import API from "../api/axios";
import {
  Tractor,
  UserCheck,
  IndianRupee,
  Tag,
  Trash2,
  CalendarPlus,
  Fuel,
  Save,
} from "lucide-react";

const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

export default function Setup() {
  const [tab, setTab] = useState("tractors"); // 'tractors' | 'workers' | 'rates'
  const [tractors, setTractors] = useState([]);
  const [workers, setWorkers] = useState([]);
  const [rates, setRates] = useState([]);

  const [tForm, setTForm] = useState({
    name: "",
    number: "",
    nextServiceHour: 250,
    insuranceExpiry: "",
    dieselPerHour: 6,
    dieselPerAcre: 5,
  });

  // State to edit diesel limits of already added tractors
  const [editLimits, setEditLimits] = useState({});

  const [wForm, setWForm] = useState({
    name: "",
    phone: "",
    salaryType: "hourly",
    commissionPerHour: "",
    monthlySalary: "",
  });

  const [rForm, setRForm] = useState({
    serviceName: "",
    defaultRate: "",
    unitLabel: "तास",
  });
  const [editRateId, setEditRateId] = useState(null);

  const [payWorkerAmt, setPayWorkerAmt] = useState({});

  const loadAll = async () => {
    try {
      const [tRes, wRes, rRes] = await Promise.all([
        API.get("/tractors"),
        API.get("/workers"),
        API.get("/rates"),
      ]);
      setTractors(tRes.data);
      setWorkers(wRes.data);
      setRates(rRes.data);

      // Initialize editable diesel limit inputs for each tractor
      const limitsMap = {};
      tRes.data.forEach((t) => {
        limitsMap[t._id] = {
          dieselPerHour: t.dieselPerHour ?? 6,
          dieselPerAcre: t.dieselPerAcre ?? 5,
        };
      });
      setEditLimits(limitsMap);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const addTractor = async (e) => {
    e.preventDefault();
    await API.post("/tractors", {
      ...tForm,
      nextServiceHour: Number(tForm.nextServiceHour) || 250,
      dieselPerHour: Number(tForm.dieselPerHour) || 6,
      dieselPerAcre: Number(tForm.dieselPerAcre) || 5,
    });
    setTForm({
      name: "",
      number: "",
      nextServiceHour: 250,
      insuranceExpiry: "",
      dieselPerHour: 6,
      dieselPerAcre: 5,
    });
    loadAll();
  };

  const updateTractorDieselLimits = async (tractorId) => {
    const limits = editLimits[tractorId];
    if (!limits) return;
    await API.put(`/tractors/${tractorId}/diesel-limits`, {
      dieselPerHour: Number(limits.dieselPerHour) || 0,
      dieselPerAcre: Number(limits.dieselPerAcre) || 0,
    });
    alert("डिझेल मर्यादा अपडेट झाली!");
    loadAll();
  };

  const resetTractorService = async (tractor) => {
    const nextTarget = (tractor.totalHoursRun || 0) + 250;
    await API.put(`/tractors/${tractor._id}/service-reset`, {
      nextServiceHour: nextTarget,
    });
    loadAll();
  };

  const deleteTractor = async (id, name) => {
    if (!window.confirm(`"${name}" हा ट्रॅक्टर डिलीट करायचा आहे का?`)) return;
    await API.delete(`/tractors/${id}`);
    loadAll();
  };

  const addWorker = async (e) => {
    e.preventDefault();
    await API.post("/workers", {
      name: wForm.name,
      phone: wForm.phone,
      salaryType: wForm.salaryType,
      commissionPerHour:
        wForm.salaryType === "hourly"
          ? Number(wForm.commissionPerHour) || 0
          : 0,
      monthlySalary:
        wForm.salaryType === "monthly" ? Number(wForm.monthlySalary) || 0 : 0,
    });
    setWForm({
      name: "",
      phone: "",
      salaryType: "hourly",
      commissionPerHour: "",
      monthlySalary: "",
    });
    loadAll();
  };

  const deleteWorker = async (id, name) => {
    if (!window.confirm(`"${name}" या ड्रायव्हरची नोंद डिलीट करायची आहे का?`))
      return;
    await API.delete(`/workers/${id}`);
    loadAll();
  };

  const handlePayWorker = async (workerId) => {
    const amt = Number(payWorkerAmt[workerId]);
    if (!amt || amt <= 0) return;
    await API.post(`/workers/${workerId}/pay`, { amount: amt });
    setPayWorkerAmt({ ...payWorkerAmt, [workerId]: "" });
    loadAll();
  };

  const handleCreditMonthlySalary = async (worker) => {
    if (
      !window.confirm(
        `"${worker.name}" यांच्या खात्यात या महिन्याचा ₹ ${formatINR(worker.monthlySalary)} पगार जमा करायचा का?`,
      )
    )
      return;
    await API.post(`/workers/${worker._id}/credit-monthly`);
    loadAll();
  };

  const saveRate = async (e) => {
    e.preventDefault();
    const cleanName = rForm.serviceName.trim();
    if (!cleanName) return;

    const payload = {
      ...rForm,
      serviceName: cleanName,
      defaultRate: Number(rForm.defaultRate) || 0,
    };

    if (editRateId) {
      await API.put(`/rates/${editRateId}`, payload);
      setEditRateId(null);
    } else {
      await API.post("/rates", payload);
    }
    setRForm({ serviceName: "", defaultRate: "", unitLabel: "तास" });
    loadAll();
  };

  const handleEditRate = (r) => {
    setEditRateId(r._id);
    setRForm({
      serviceName: r.serviceName,
      defaultRate: r.defaultRate,
      unitLabel: r.unitLabel || "तास",
    });
  };

  const handleDeleteRate = async (id, name) => {
    if (!window.confirm(`"${name}" हे काम डिलीट करायचे आहे का?`)) return;
    await API.delete(`/rates/${id}`);
    loadAll();
  };

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto space-y-4">
      {/* 3 Setup Tabs */}
      <div className="grid grid-cols-3 gap-1.5 bg-white p-1.5 rounded-2xl border border-gray-200 shadow-2xs">
        {[
          { id: "tractors", label: `ट्रॅक्टर (${tractors.length})` },
          { id: "workers", label: "ड्रायव्हर पगार" },
          { id: "rates", label: "कामाचे दर" },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`py-2 rounded-xl text-xs font-bold transition-all ${
              tab === t.id
                ? "bg-emerald-700 text-white shadow-xs"
                : "text-gray-500"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: TRACTORS */}
      {tab === "tractors" && (
        <div className="space-y-4">
          <form
            onSubmit={addTractor}
            className="bg-white border border-gray-200 p-4 rounded-3xl space-y-3 shadow-2xs"
          >
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Tractor className="w-4 h-4 text-emerald-700" /> नवीन ट्रॅक्टर
              जोडा
            </h2>
            <input
              type="text"
              required
              placeholder="ट्रॅक्टर नाव (उदा. ट्रॅक्टर 1 - Mahindra 575)"
              value={tForm.name}
              onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
            />
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="नंबर (MH-09-AB-1234)"
                value={tForm.number}
                onChange={(e) => setTForm({ ...tForm, number: e.target.value })}
                className="bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
              />
              <input
                type="date"
                title="इन्शुरन्स संपण्याची तारीख"
                value={tForm.insuranceExpiry}
                onChange={(e) =>
                  setTForm({ ...tForm, insuranceExpiry: e.target.value })
                }
                className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-xs"
              />
            </div>

            {/* 1 Taas & 1 Acre Diesel Limit Inputs */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  1 तास डिझेल मर्यादा (लिटर)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="उदा. 6"
                  value={tForm.dieselPerHour}
                  onChange={(e) =>
                    setTForm({ ...tForm, dieselPerHour: e.target.value })
                  }
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-gray-600 mb-1">
                  1 एकर डिझेल मर्यादा (लिटर)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  required
                  placeholder="उदा. 5"
                  value={tForm.dieselPerAcre}
                  onChange={(e) =>
                    setTForm({ ...tForm, dieselPerAcre: e.target.value })
                  }
                  className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2 text-xs font-bold text-gray-900"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs"
            >
              + ट्रॅक्टर जतन करा
            </button>
          </form>

          <div className="space-y-2.5">
            {tractors.map((t) => (
              <div
                key={t._id}
                className="bg-white border border-gray-200 p-4 rounded-2xl space-y-2.5 shadow-2xs"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-bold text-gray-900 text-sm">
                      {t.name}
                    </h4>
                    <p className="text-[11px] text-gray-500">{t.number}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => resetTractorService(t)}
                      className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold"
                    >
                      ऑईल चेंज झाले
                    </button>
                    <button
                      onClick={() => deleteTractor(t._id, t.name)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                      title="ट्रॅक्टर डिलीट करा"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Editable Diesel Limit Section for Existing Tractor */}
                <div className="bg-gray-50 border border-gray-200 p-2.5 rounded-xl space-y-2">
                  <p className="text-[11px] font-bold text-gray-700 flex items-center gap-1">
                    <Fuel className="w-3.5 h-3.5 text-emerald-700" /> सरासरी
                    डिझेल मर्यादा सेट करा (जास्त डिझेल अलर्टसाठी)
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="block text-[10px] text-gray-500 mb-0.5">
                        1 तास (लिटर)
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={editLimits[t._id]?.dieselPerHour ?? 6}
                        onChange={(e) =>
                          setEditLimits({
                            ...editLimits,
                            [t._id]: {
                              ...editLimits[t._id],
                              dieselPerHour: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900"
                      />
                    </div>
                    <div>
                      <span className="block text-[10px] text-gray-500 mb-0.5">
                        1 एकर (लिटर)
                      </span>
                      <input
                        type="number"
                        step="0.1"
                        value={editLimits[t._id]?.dieselPerAcre ?? 5}
                        onChange={(e) =>
                          setEditLimits({
                            ...editLimits,
                            [t._id]: {
                              ...editLimits[t._id],
                              dieselPerAcre: e.target.value,
                            },
                          })
                        }
                        className="w-full bg-white border border-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-bold text-gray-900"
                      />
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateTractorDieselLimits(t._id)}
                    className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-1.5 rounded-lg text-[11px] flex items-center justify-center gap-1"
                  >
                    <Save className="w-3.5 h-3.5" /> मर्यादा अपडेट करा
                  </button>
                </div>

                <div className="flex justify-between text-[11px] text-gray-600 pt-2 border-t border-gray-100">
                  <span>
                    चाललेले तास: <strong>{t.totalHoursRun || 0}</strong> /{" "}
                    {t.nextServiceHour || 250} तास
                  </span>
                  {t.insuranceExpiry && (
                    <span>
                      इन्शुरन्स:{" "}
                      <strong>
                        {new Date(t.insuranceExpiry).toLocaleDateString(
                          "en-GB",
                        )}
                      </strong>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: WORKERS SALARY (HOURLY vs MONTHLY) */}
      {tab === "workers" && (
        <div className="space-y-4">
          <form
            onSubmit={addWorker}
            className="bg-white border border-gray-200 p-4 rounded-3xl space-y-3 shadow-2xs"
          >
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-emerald-700" /> नवीन ड्रायव्हर
              जोडा
            </h2>

            <div className="grid grid-cols-2 gap-2 bg-gray-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setWForm({ ...wForm, salaryType: "hourly" })}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  wForm.salaryType === "hourly"
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-gray-500"
                }`}
              >
                तासावर / कमिशन (/तास)
              </button>
              <button
                type="button"
                onClick={() => setWForm({ ...wForm, salaryType: "monthly" })}
                className={`py-2 rounded-lg text-xs font-bold transition-all ${
                  wForm.salaryType === "monthly"
                    ? "bg-white text-emerald-800 shadow-2xs"
                    : "text-gray-500"
                }`}
              >
                महिना पगार (Monthly)
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="ड्रायव्हरचे नाव (उदा. संतोष माने)"
              value={wForm.name}
              onChange={(e) => setWForm({ ...wForm, name: e.target.value })}
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="tel"
                placeholder="मोबाईल नंबर"
                value={wForm.phone}
                onChange={(e) => setWForm({ ...wForm, phone: e.target.value })}
                className="bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
              />

              {wForm.salaryType === "hourly" ? (
                <input
                  type="number"
                  required
                  placeholder="दर ₹ / तास (उदा. 100)"
                  value={wForm.commissionPerHour}
                  onChange={(e) =>
                    setWForm({ ...wForm, commissionPerHour: e.target.value })
                  }
                  className="bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
                />
              ) : (
                <input
                  type="number"
                  required
                  placeholder="महिना पगार ₹ (उदा. 12000)"
                  value={wForm.monthlySalary}
                  onChange={(e) =>
                    setWForm({ ...wForm, monthlySalary: e.target.value })
                  }
                  className="bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs"
                />
              )}
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs"
            >
              + ड्रायव्हर जतन करा
            </button>
          </form>

          {/* Drivers List */}
          <div className="space-y-3">
            {workers.map((w) => {
              const isMonthly = w.salaryType === "monthly";
              const pendingSalary =
                (w.totalCommissionEarned || 0) - (w.totalPaid || 0);

              return (
                <div
                  key={w._id}
                  className="bg-white border border-gray-200 p-4 rounded-2xl space-y-3 shadow-2xs"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-gray-900 text-sm">
                          {w.name}
                        </h4>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                            isMonthly
                              ? "bg-blue-50 text-blue-700 border border-blue-200"
                              : "bg-amber-50 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {isMonthly ? "महिना पगार" : "तासावर"}
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 mt-0.5">
                        {isMonthly
                          ? `ठराविक पगार: ₹ ${formatINR(w.monthlySalary)} / महिना`
                          : `कमिशन दर: ₹ ${formatINR(w.commissionPerHour)} / तास`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500">देणे बाकी</p>
                        <p
                          className={`text-base font-bold ${
                            pendingSalary > 0
                              ? "text-red-600"
                              : "text-emerald-700"
                          }`}
                        >
                          ₹ {formatINR(pendingSalary)}
                        </p>
                      </div>
                      <button
                        onClick={() => deleteWorker(w._id, w.name)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                        title="ड्रायव्हर डिलीट करा"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {isMonthly && (
                    <button
                      onClick={() => handleCreditMonthlySalary(w)}
                      className="w-full bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                    >
                      <CalendarPlus className="w-4 h-4" /> + या महिन्याचा पगार
                      खात्यात जोडा (₹ {formatINR(w.monthlySalary)})
                    </button>
                  )}

                  <div className="grid grid-cols-2 gap-2 bg-gray-50 p-2.5 rounded-xl text-xs">
                    <div>
                      <span className="text-gray-500 text-[11px]">
                        {isMonthly ? "एकूण जमा पगार:" : "एकूण कमिशन:"}
                      </span>
                      <p className="font-bold text-gray-900">
                        ₹ {formatINR(w.totalCommissionEarned || 0)}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-500 text-[11px]">
                        एकूण दिलेले (रोख/उचल):
                      </span>
                      <p className="font-bold text-emerald-700">
                        ₹ {formatINR(w.totalPaid || 0)}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="number"
                      placeholder="पगार / उचल ₹ द्या"
                      value={payWorkerAmt[w._id] || ""}
                      onChange={(e) =>
                        setPayWorkerAmt({
                          ...payWorkerAmt,
                          [w._id]: e.target.value,
                        })
                      }
                      className="flex-1 bg-gray-50 border border-gray-300 rounded-xl px-3 py-2 text-xs"
                    />
                    <button
                      onClick={() => handlePayWorker(w._id)}
                      className="bg-emerald-700 text-white font-bold px-4 py-2 rounded-xl text-xs flex items-center gap-1"
                    >
                      <IndianRupee className="w-3.5 h-3.5" /> द्या
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: DYNAMIC SERVICE RATE CARD (ADD / EDIT / DELETE) */}
      {tab === "rates" && (
        <div className="space-y-4">
          <form
            onSubmit={saveRate}
            className="bg-white border border-gray-200 p-4 rounded-3xl space-y-3 shadow-2xs"
          >
            <h2 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <Tag className="w-4 h-4 text-emerald-700" />
              {editRateId ? "कामाची माहिती अपडेट करा" : "नवीन काम व दर जोडा"}
            </h2>
            <p className="text-[11px] text-gray-500">
              तुम्ही येथे कोणतेही नवीन काम (उदा. नांगरणी, सरी, खुरूट, रोटरेझर)
              जोडू, बदलू किंवा डिलीट करू शकता.
            </p>

            <input
              type="text"
              required
              placeholder="कामाचे नाव टाका (उदा. सरी, नांगरणी)"
              value={rForm.serviceName}
              onChange={(e) =>
                setRForm({ ...rForm, serviceName: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-xs font-semibold"
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={rForm.unitLabel}
                onChange={(e) =>
                  setRForm({ ...rForm, unitLabel: e.target.value })
                }
                className="bg-gray-50 border border-gray-300 rounded-xl px-2.5 py-2.5 text-xs font-bold"
              >
                <option value="तास">तास (Hour)</option>
                <option value="एकर">एकर (Acre)</option>
              </select>
              <input
                type="number"
                required
                placeholder="दर ₹ (उदा. 1200)"
                value={rForm.defaultRate}
                onChange={(e) =>
                  setRForm({ ...rForm, defaultRate: e.target.value })
                }
                className="bg-gray-50 border border-gray-300 rounded-xl px-3 py-2.5 text-xs font-bold"
              />
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-emerald-700 text-white font-bold py-3 rounded-xl text-xs"
              >
                {editRateId ? "अपडेट करा" : "+ काम व दर जतन करा"}
              </button>
              {editRateId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditRateId(null);
                    setRForm({
                      serviceName: "",
                      defaultRate: "",
                      unitLabel: "तास",
                    });
                  }}
                  className="bg-gray-200 text-gray-700 font-bold px-4 rounded-xl text-xs"
                >
                  रद्द
                </button>
              )}
            </div>
          </form>

          <div className="space-y-2">
            {rates.map((r) => (
              <div
                key={r._id}
                className="bg-white border border-gray-200 px-4 py-3 rounded-2xl flex justify-between items-center text-xs shadow-2xs"
              >
                <div>
                  <p className="font-bold text-gray-900">{r.serviceName}</p>
                  <span className="inline-block mt-0.5 font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md text-[11px]">
                    ₹ {formatINR(r.defaultRate)} / {r.unitLabel || "तास"}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleEditRate(r)}
                    className="bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1.5 rounded-xl text-[11px] font-bold"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRate(r._id, r.serviceName)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-xl"
                    title="डिलीट करा"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { openFreeSMS, openFreeWhatsApp } from "../utils/smsLauncher";
import { downloadClientStatementPDF } from "../utils/pdfGenerator";
import {
  ArrowLeft,
  Send,
  IndianRupee,
  BellRing,
  CheckCircle2,
  MessageCircle,
  FileDown,
  Trash2,
} from "lucide-react";

const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

export default function ClientDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [payAmount, setPayAmount] = useState("");
  const [payNote, setPayNote] = useState("");
  const [smsPopup, setSmsPopup] = useState(null);
  const [loading, setLoading] = useState(false);

  const loadHistory = async () => {
    try {
      const res = await API.get(`/clients/${id}/history`);
      setData(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadHistory();
  }, [id]);

  const handleReceivePayment = async (e) => {
    e.preventDefault();
    if (!payAmount || Number(payAmount) <= 0) return;
    setLoading(true);
    try {
      const res = await API.post("/payments", {
        clientId: id,
        amount: Number(payAmount),
        note: payNote,
      });
      setPayAmount("");
      setPayNote("");
      setSmsPopup(res.data.smsData);
      loadHistory();
    } catch (err) {
      alert(err.response?.data?.error || "पेमेंट नोंद करताना चूक झाली");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteWork = async (workId) => {
    if (
      !window.confirm(
        "तुम्हाला ही कामाची नोंद रद्द करायची आहे का? बाकी रक्कम आपोआप अपडेट होईल.",
      )
    )
      return;
    try {
      await API.delete(`/works/${workId}`);
      loadHistory();
    } catch (err) {
      alert("नोंद रद्द करताना चूक झाली");
    }
  };

  const handleDeleteClient = async () => {
    if (
      !window.confirm(
        `तुम्हाला "${data.client.name}" यांचे पूर्ण खाते आणि सर्व नोंदी डिलीट करायच्या आहेत का?`,
      )
    )
      return;
    try {
      await API.delete(`/clients/${id}`);
      navigate("/clients");
    } catch (err) {
      alert("खाते डिलीट करताना चूक झाली");
    }
  };

  if (!data) {
    return (
      <div className="p-8 text-center text-gray-500 text-sm">
        माहिती लोड होत आहे...
      </div>
    );
  }

  const { client, works, transactions, reminderSms } = data;

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto space-y-4">
      {/* Top Action Bar: Back + PDF + Delete Client */}
      <div className="flex justify-between items-center">
        <button
          onClick={() => navigate("/clients")}
          className="flex items-center gap-1.5 text-xs font-semibold text-gray-600 hover:text-emerald-700"
        >
          <ArrowLeft className="w-4 h-4" /> सर्व शेतकरी यादी
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={() =>
              downloadClientStatementPDF(client, transactions, works)
            }
            className="bg-slate-800 hover:bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-2xs"
          >
            <FileDown className="w-3.5 h-3.5" /> PDF हिशोब
          </button>

          <button
            onClick={handleDeleteClient}
            className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 p-2 rounded-xl"
            title="शेतकरी खाते डिलीट करा"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Client Balance Card */}
      <div className="bg-white border border-gray-200 rounded-3xl p-4 shadow-2xs">
        <div className="flex justify-between items-start">
          <div>
            <h2 className="text-lg font-bold text-gray-900">{client.name}</h2>
            <p className="text-xs text-gray-500">
              {client.village ? `${client.village} • ` : ""}
              {client.phone}
            </p>
          </div>

          <div className="text-right">
            {client.balance > 0 ? (
              <>
                <p className="text-[11px] font-semibold text-red-600">
                  एकूण येणे बाकी
                </p>
                <p className="text-2xl font-bold text-red-600">
                  ₹ {formatINR(client.balance)}
                </p>
              </>
            ) : client.balance < 0 ? (
              <>
                <p className="text-[11px] font-semibold text-emerald-700">
                  ॲडव्हान्स शिल्लक
                </p>
                <p className="text-2xl font-bold text-emerald-700">
                  ₹ {formatINR(Math.abs(client.balance))}
                </p>
              </>
            ) : (
              <span className="text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-xl">
                हिशोब CLEAR ₹ 0
              </span>
            )}
          </div>
        </div>

        {/* Reminder Buttons */}
        {client.balance > 0 && reminderSms && (
          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <button
              onClick={() => openFreeSMS(client.phone, reminderSms)}
              className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <BellRing className="w-4 h-4" /> SMS आठवण
            </button>
            <button
              onClick={() => openFreeWhatsApp(client.phone, reminderSms)}
              className="bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp आठवण
            </button>
          </div>
        )}
      </div>

      {/* Receive Payment Form */}
      <form
        onSubmit={handleReceivePayment}
        className="bg-white border border-emerald-200 rounded-3xl p-4 space-y-3 shadow-2xs"
      >
        <h3 className="text-sm font-bold text-emerald-800 flex items-center gap-1.5">
          <IndianRupee className="w-4 h-4" /> पैसे जमा करा (बाकी किंवा
          ॲडव्हान्स)
        </h3>
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            required
            placeholder="रक्कम ₹ (उदा. 2000)"
            value={payAmount}
            onChange={(e) => setPayAmount(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
          />
          <input
            type="text"
            placeholder="शेरा (रोख / PhonePe)"
            value={payNote}
            onChange={(e) => setPayNote(e.target.value)}
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm text-gray-900"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold py-3 rounded-xl text-xs shadow-xs"
        >
          {loading ? "थांबा..." : "जमा करा आणि पावती पाठवा"}
        </button>
      </form>

      {/* Work Details History (with Delete option) */}
      {works.length > 0 && (
        <div>
          <h3 className="text-sm font-bold text-gray-800 mb-2">कामाचा तपशील</h3>
          <div className="space-y-2">
            {works.map((w) => (
              <div
                key={w._id}
                className="bg-white border border-gray-200 p-3.5 rounded-2xl text-xs flex justify-between items-center shadow-2xs"
              >
                <div>
                  <p className="font-bold text-gray-900">
                    {w.serviceType} ({w.hoursOrUnits} तास/एकर) —{" "}
                    <span className="text-emerald-700">
                      ₹ {formatINR(w.totalBill)}
                    </span>
                  </p>
                  <p className="text-[11px] text-gray-500 mt-0.5">
                    {new Date(w.date).toLocaleDateString("en-GB")} •{" "}
                    {w.tractor?.name} • {w.worker?.name}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteWork(w._id)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg"
                  title="नोंद रद्द करा"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Complete Transaction Ledger */}
      <div>
        <h3 className="text-sm font-bold text-gray-800 mb-2">
          संपूर्ण व्यवहार इतिहास (Ledger)
        </h3>
        <div className="space-y-2">
          {transactions.length === 0 ? (
            <p className="text-xs text-gray-500 text-center py-4">
              अजून कोणताही व्यवहार नाही.
            </p>
          ) : (
            transactions.map((t) => {
              const isBill = t.type === "Bill";
              return (
                <div
                  key={t._id}
                  className="bg-white border border-gray-200 p-3 rounded-2xl flex justify-between items-center shadow-2xs"
                >
                  <div>
                    <p className="text-xs font-bold text-gray-900">
                      {isBill
                        ? "कामाचे बिल"
                        : t.type === "Advance_Received"
                          ? "ॲडव्हान्स जमा"
                          : "पैसे जमा"}
                    </p>
                    <p className="text-[11px] text-gray-500">
                      {new Date(t.date).toLocaleDateString("en-GB")} • {t.note}
                    </p>
                  </div>
                  <span
                    className={`text-sm font-bold ${isBill ? "text-amber-600" : "text-emerald-700"}`}
                  >
                    {isBill
                      ? `+ ₹ ${formatINR(t.amount)}`
                      : `- ₹ ${formatINR(t.amount)}`}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* SMS & WhatsApp Modal */}
      {smsPopup && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="w-6 h-6" />
              <h3 className="font-bold text-base">पेमेंट जमा झाले!</h3>
            </div>

            <div className="bg-gray-50 p-3.5 rounded-2xl text-xs text-gray-800 leading-relaxed border border-gray-200">
              {smsPopup.text}
            </div>

            <button
              onClick={() => {
                openFreeSMS(smsPopup.phone, smsPopup.text);
                setSmsPopup(null);
              }}
              className="w-full bg-amber-500 hover:bg-amber-600 text-gray-950 font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> SMS पावती पाठवा (Free)
            </button>

            <button
              onClick={() => {
                openFreeWhatsApp(smsPopup.phone, smsPopup.text);
                setSmsPopup(null);
              }}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" /> WhatsApp वर पावती पाठवा
            </button>

            <button
              onClick={() => setSmsPopup(null)}
              className="w-full text-center text-xs font-medium text-gray-500 py-1"
            >
              बंद करा
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

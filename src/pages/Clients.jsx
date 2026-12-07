import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { Search, UserPlus, ChevronRight } from "lucide-react";

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState("");
  const [balanceFilter, setBalanceFilter] = useState("all"); // 'all' | 'baaki' | 'advance'
  const [showAdd, setShowAdd] = useState(false);
  const [newClient, setNewClient] = useState({
    name: "",
    village: "",
    phone: "",
    balance: 0,
  });

  const loadClients = async () => {
    const { data } = await API.get("/clients");
    setClients(data);
  };

  useEffect(() => {
    loadClients();
  }, []);

  const handleAddClient = async (e) => {
    e.preventDefault();
    try {
      await API.post("/clients", {
        ...newClient,
        balance: Number(newClient.balance) || 0,
      });
      setNewClient({ name: "", village: "", phone: "", balance: 0 });
      setShowAdd(false);
      loadClients();
    } catch (err) {
      alert(err.response?.data?.error || "हा मोबाईल नंबर आधीच नोंदवलेला आहे");
    }
  };

  const filtered = clients.filter((c) => {
    const matchesSearch =
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.village.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;
    if (balanceFilter === "baaki") return c.balance > 0;
    if (balanceFilter === "advance") return c.balance < 0;
    return true;
  });

  return (
    <div className="p-4 pb-24 max-w-lg mx-auto space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-lg font-bold text-gray-900">शेतकरी खाते (Khata)</h2>
        <button
          onClick={() => setShowAdd(!showAdd)}
          className="bg-emerald-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs"
        >
          <UserPlus className="w-4 h-4" /> नवीन शेतकरी
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddClient}
          className="bg-white border border-emerald-200 p-4 rounded-2xl space-y-3 shadow-sm"
        >
          <h3 className="text-sm font-bold text-emerald-800">
            नवीन शेतकरी नोंदणी
          </h3>
          <input
            type="text"
            required
            placeholder="शेतकऱ्याचे पूर्ण नाव *"
            value={newClient.name}
            onChange={(e) =>
              setNewClient({ ...newClient, name: e.target.value })
            }
            className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <div className="grid grid-cols-2 gap-2.5">
            <input
              type="tel"
              required
              placeholder="मोबाईल नंबर *"
              value={newClient.phone}
              onChange={(e) =>
                setNewClient({ ...newClient, phone: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
            <input
              type="text"
              placeholder="गाव"
              value={newClient.village}
              onChange={(e) =>
                setNewClient({ ...newClient, village: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-[11px] font-medium text-gray-600 mb-1">
              जुनी बाकी असल्यास टाका (ॲडव्हान्स असल्यास - उणे टाका)
            </label>
            <input
              type="number"
              placeholder="0"
              value={newClient.balance}
              onChange={(e) =>
                setNewClient({ ...newClient, balance: e.target.value })
              }
              className="w-full bg-gray-50 border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            className="w-full bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm"
          >
            शेतकरी जतन करा
          </button>
        </form>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
        <input
          type="text"
          placeholder="नाव, गाव किंवा मोबाईल शोधा..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-white border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-900 shadow-2xs"
        />
      </div>

      {/* Balance Filter Pills */}
      <div className="flex gap-2">
        {[
          { id: "all", label: "सर्व शेतकरी" },
          { id: "baaki", label: "येणे बाकी (उधार)" },
          { id: "advance", label: "ॲडव्हान्स जमा" },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setBalanceFilter(f.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              balanceFilter === f.id
                ? "bg-emerald-700 text-white border-emerald-700"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Client List */}
      <div className="space-y-2.5">
        {filtered.map((client) => (
          <Link
            key={client._id}
            to={`/clients/${client._id}`}
            className="bg-white border border-gray-200 hover:border-emerald-400 p-3.5 rounded-2xl flex items-center justify-between shadow-2xs transition-all"
          >
            <div>
              <h3 className="font-bold text-gray-900 text-sm">{client.name}</h3>
              <p className="text-xs text-gray-500">
                {client.village ? `${client.village} • ` : ""}
                {client.phone}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="text-right">
                {client.balance > 0 ? (
                  <>
                    <p className="text-[10px] font-semibold text-red-600">
                      येणे बाकी
                    </p>
                    <p className="text-sm font-bold text-red-600">
                      ₹ {client.balance}
                    </p>
                  </>
                ) : client.balance < 0 ? (
                  <>
                    <p className="text-[10px] font-semibold text-emerald-700">
                      ॲडव्हान्स जमा
                    </p>
                    <p className="text-sm font-bold text-emerald-700">
                      ₹ {Math.abs(client.balance)}
                    </p>
                  </>
                ) : (
                  <span className="text-[11px] font-bold text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg">
                    CLEAR ₹ 0
                  </span>
                )}
              </div>
              <ChevronRight className="w-4 h-4 text-gray-400" />
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

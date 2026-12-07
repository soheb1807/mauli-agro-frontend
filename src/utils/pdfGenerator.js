import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

// Marathi Unicode ko PDF-safe readable text mein convert karne ka helper
const toPdfSafeText = (str) => {
  if (!str) return "-";

  // 1. Common Marathi words ka seedha clean translation
  const phraseMap = {
    नांगरणी: "Nangarani (Ploughing)",
    रोटावेटर: "Rotavator",
    पेरणी: "Perani (Sowing)",
    "ट्रॉली वाहतूक": "Trolley Transport",
    मळणी: "Malani (Threshing)",
    "इतर काम": "Other Work",
    "तास/एकर": "Tas/Acre",
    "कामासोबत जमा": "Kamasobat Jama",
    "ॲडव्हान्स जमा": "Advance Jama",
    "रोख जमा": "Cash Jama",
    "कामाचे बिल": "Work Bill",
    "पैसे जमा": "Payment Jama",
  };

  let text = String(str);
  Object.keys(phraseMap).forEach((mrWord) => {
    text = text.split(mrWord).join(phraseMap[mrWord]);
  });

  // 2. Agar kisan ka naam ya gaon Marathi mein likha ho, toh use Roman letters mein transliterate karein
  const charMap = {
    अ: "a",
    आ: "aa",
    इ: "i",
    ई: "ee",
    उ: "u",
    ऊ: "oo",
    ए: "e",
    ऐ: "ai",
    ओ: "o",
    औ: "au",
    ॲ: "a",
    ऑ: "o",
    "ा": "a",
    "ि": "i",
    "ी": "ee",
    "ु": "u",
    "ू": "oo",
    "े": "e",
    "ै": "ai",
    "ो": "o",
    "ौ": "au",
    "ॅ": "a",
    "ॉ": "o",
    "ं": "n",
    "ः": "h",
    "्": "",
    क: "k",
    ख: "kh",
    ग: "g",
    घ: "gh",
    च: "ch",
    छ: "chh",
    ज: "j",
    झ: "jh",
    ट: "t",
    ठ: "th",
    ड: "d",
    ढ: "dh",
    ण: "n",
    त: "t",
    थ: "th",
    द: "d",
    ध: "dh",
    न: "n",
    प: "p",
    फ: "ph",
    ब: "b",
    भ: "bh",
    म: "m",
    य: "y",
    र: "r",
    ल: "l",
    व: "v",
    श: "sh",
    ष: "sh",
    स: "s",
    ह: "h",
    ळ: "l",
    क्ष: "ksh",
    ज्ञ: "dny",
  };

  let result = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (charMap[ch] !== undefined) {
      result += charMap[ch];
    } else if (ch.charCodeAt(0) < 128) {
      result += ch;
    }
  }

  return result.trim() || "-";
};

const formatNum = (num) => Number(num || 0).toLocaleString("en-IN");

export const downloadClientStatementPDF = (client, transactions, works) => {
  const doc = new jsPDF();

  // Header Banner
  doc.setFillColor(20, 83, 45);
  doc.rect(0, 0, 210, 32, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.text("MAULI AGRO SERVICES", 14, 15);
  doc.setFontSize(10);
  doc.text("Tractor Work, Billing & Ledger Statement", 14, 23);
  doc.text(`Date: ${new Date().toLocaleDateString("en-GB")}`, 160, 23);

  // Farmer Details
  doc.setTextColor(20, 20, 20);
  doc.setFontSize(11);
  doc.text(`Farmer Name: ${toPdfSafeText(client.name)}`, 14, 42);
  doc.text(`Village: ${toPdfSafeText(client.village)}`, 14, 49);
  doc.text(`Mobile: ${client.phone}`, 120, 42);

  // Balance Status
  const balText =
    client.balance > 0
      ? `Total Pending (Baaki): Rs. ${formatNum(client.balance)}`
      : client.balance < 0
        ? `Advance Balance: Rs. ${formatNum(Math.abs(client.balance))}`
        : `Account Status: CLEAR (Rs. 0)`;

  doc.setFontSize(11);
  doc.setTextColor(
    client.balance > 0 ? 185 : 21,
    client.balance > 0 ? 28 : 128,
    28,
  );
  doc.text(balText, 120, 49);

  // Work Details Table
  if (works.length > 0) {
    doc.setTextColor(20, 83, 45);
    doc.setFontSize(11);
    doc.text("Work History (Kaam Tapshil)", 14, 62);

    autoTable(doc, {
      startY: 66,
      head: [
        [
          "Date",
          "Work Type",
          "Tractor",
          "Hours/Acre",
          "Rate (Rs)",
          "Total Bill (Rs)",
        ],
      ],
      body: works.map((w) => [
        new Date(w.date).toLocaleDateString("en-GB"),
        toPdfSafeText(w.serviceType),
        toPdfSafeText(w.tractor?.name),
        w.hoursOrUnits,
        formatNum(w.rate),
        formatNum(w.totalBill),
      ]),
      theme: "grid",
      headStyles: { fillColor: [20, 83, 45] },
    });
  }

  // Ledger Transactions Table
  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 12 : 66;
  doc.setTextColor(20, 83, 45);
  doc.setFontSize(11);
  doc.text("Payment & Billing Ledger", 14, finalY);

  autoTable(doc, {
    startY: finalY + 4,
    head: [["Date", "Type", "Details", "Amount (Rs)"]],
    body: transactions.map((t) => [
      new Date(t.date).toLocaleDateString("en-GB"),
      t.type === "Bill" ? "Work Bill (+)" : "Payment Jama (-)",
      toPdfSafeText(t.note),
      formatNum(t.amount),
    ]),
    theme: "striped",
    headStyles: { fillColor: [30, 41, 59] },
  });

  doc.save(`${toPdfSafeText(client.name).replace(/\s+/g, "_")}_Hisab.pdf`);
};

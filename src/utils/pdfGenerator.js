const formatINR = (num) => Number(num || 0).toLocaleString("en-IN");

export const downloadClientStatementPDF = (
  client,
  transactions = [],
  works = [],
) => {
  const today = new Date().toLocaleDateString("en-GB");

  const balanceLabel =
    client.balance > 0
      ? `<span style="color:#dc2626;">एकूण येणे बाकी: ₹ ${formatINR(client.balance)}</span>`
      : client.balance < 0
        ? `<span style="color:#047857;">ॲडव्हान्स शिल्लक: ₹ ${formatINR(Math.abs(client.balance))}</span>`
        : `<span style="color:#047857;">हिशोब CLEAR ₹ 0</span>`;

  const worksRows =
    works.length === 0
      ? `<tr><td colspan="6" style="text-align:center;color:#6b7280;padding:10px;">कामाची नोंद नाही</td></tr>`
      : works
          .map(
            (w) => `
          <tr>
            <td>${new Date(w.date).toLocaleDateString("en-GB")}</td>
            <td><strong>${w.serviceType || "-"}</strong></td>
            <td>${w.tractor?.name || "-"}</td>
            <td>${w.hoursOrUnits} ${w.unitLabel || "तास/एकर"}</td>
            <td style="text-align:right;">₹ ${formatINR(w.rate)}</td>
            <td style="text-align:right;font-weight:700;">₹ ${formatINR(w.totalBill)}</td>
          </tr>
        `,
          )
          .join("");

  const txRows =
    transactions.length === 0
      ? `<tr><td colspan="4" style="text-align:center;color:#6b7280;padding:10px;">व्यवहाराची नोंद नाही</td></tr>`
      : transactions
          .map((t) => {
            const isBill = t.type === "Bill";
            const typeLabel = isBill
              ? "कामाचे बिल (+)"
              : t.type === "Advance_Received"
                ? "ॲडव्हान्स जमा (-)"
                : "पैसे जमा (-)";
            return `
            <tr>
              <td>${new Date(t.date).toLocaleDateString("en-GB")}</td>
              <td>${typeLabel}</td>
              <td>${t.note || "-"}</td>
              <td style="text-align:right;font-weight:700;color:${isBill ? "#d97706" : "#047857"};">
                ${isBill ? "+" : "-"} ₹ ${formatINR(t.amount)}
              </td>
            </tr>
          `;
          })
          .join("");

  const html = `
    <!DOCTYPE html>
    <html lang="mr">
    <head>
      <meta charset="UTF-8" />
      <title>माऊली ॲग्रो - ${client.name}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link
        href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&display=swap"
        rel="stylesheet"
      />
      <style>
        * { box-sizing: border-box; }
        body {
          font-family: 'Noto Sans Devanagari', sans-serif;
          margin: 0;
          padding: 20px;
          color: #111827;
          background: #ffffff;
        }
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #14532d;
          color: #ffffff;
          padding: 16px 20px;
          border-radius: 10px;
          margin-bottom: 16px;
        }
        .brand { font-size: 22px; font-weight: 700; margin: 0; }
        .sub { font-size: 12px; opacity: 0.9; margin: 2px 0 0; }
        .meta { text-align: right; font-size: 12px; }
        .client-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          background: #f3f4f6;
          border: 1px solid #e5e7eb;
          border-radius: 10px;
          padding: 12px 14px;
          margin-bottom: 18px;
        }
        .client-name { font-size: 16px; font-weight: 700; margin: 0; }
        .client-info { font-size: 12px; color: #4b5563; margin: 2px 0 0; }
        .balance { font-size: 15px; font-weight: 700; text-align: right; }
        h3 { font-size: 14px; color: #14532d; margin: 16px 0 8px; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { border: 1px solid #d1d5db; padding: 8px 10px; text-align: left; }
        th { background: #14532d; color: #ffffff; font-weight: 600; }
        tr:nth-child(even) td { background: #f9fafb; }
        .footer {
          margin-top: 24px;
          text-align: center;
          font-size: 11px;
          color: #6b7280;
          border-top: 1px solid #e5e7eb;
          padding-top: 10px;
        }
        @media print { body { padding: 8px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1 class="brand">माऊली ॲग्रो सर्व्हिसेस</h1>
          <p class="sub">ट्रॅक्टर काम, बिलिंग आणि खाते हिशोब पत्रक</p>
        </div>
        <div class="meta">
          <div>दिनांक: <strong>${today}</strong></div>
        </div>
      </div>

      <div class="client-box">
        <div>
          <p class="client-name">${client.name}</p>
          <p class="client-info">
            ${client.village ? `${client.village} • ` : ""}${client.phone || ""}
          </p>
        </div>
        <div class="balance">${balanceLabel}</div>
      </div>

      <h3>कामाचा तपशील (Work History)</h3>
      <table>
        <thead>
          <tr>
            <th>दिनांक</th>
            <th>कामाचा प्रकार</th>
            <th>ट्रॅक्टर</th>
            <th>तास / एकर</th>
            <th style="text-align:right;">दर (₹)</th>
            <th style="text-align:right;">एकूण बिल (₹)</th>
          </tr>
        </thead>
        <tbody>${worksRows}</tbody>
      </table>

      <h3>पेमेंट आणि बिलिंग खातेवही (Ledger)</h3>
      <table>
        <thead>
          <tr>
            <th>दिनांक</th>
            <th>प्रकार</th>
            <th>तपशील / शेरा</th>
            <th style="text-align:right;">रक्कम (₹)</th>
          </tr>
        </thead>
        <tbody>${txRows}</tbody>
      </table>

      <div class="footer">माऊली ॲग्रो सर्व्हिसेस • धन्यवाद!</div>

      <script>
        window.onload = function () {
          setTimeout(function () {
            window.print();
          }, 500);
        };
      </script>
    </body>
    </html>
  `;

  const printWindow = window.open("", "_blank", "width=800,height=900");
  if (!printWindow) {
    alert("कृपया ब्राउझरमध्ये Pop-up allow करा आणि पुन्हा PDF दाबा.");
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
};

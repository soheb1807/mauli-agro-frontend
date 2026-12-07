export const openFreeSMS = (phone, message) => {
  if (!phone || !message) return;
  const cleanPhone = String(phone).replace(/\D/g, "");
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const separator = isIOS ? "&" : "?";
  const smsUrl = `sms:${cleanPhone}${separator}body=${encodeURIComponent(message)}`;
  window.location.href = smsUrl;
};

export const openFreeWhatsApp = (phone, message) => {
  if (!phone || !message) return;
  // Digits nikal kar India ka 91 country code lagayein agar nahi hai toh
  let cleanPhone = String(phone).replace(/\D/g, "");
  if (cleanPhone.length === 10) {
    cleanPhone = `91${cleanPhone}`;
  }
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, "_blank");
};

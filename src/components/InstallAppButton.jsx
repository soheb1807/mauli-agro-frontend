import React, { useState, useEffect } from "react";
import { Download, X, Share } from "lucide-react";

export default function InstallAppButton() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showButton, setShowButton] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  useEffect(() => {
    // Check agar app pehle se installed hai
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      window.navigator.standalone === true;

    if (isStandalone) return;

    // Check iPhone/iPad Safari
    const iosCheck =
      /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    if (iosCheck) {
      setIsIOS(true);
      setShowButton(true);
    }

    // Android Chrome & Desktop Chrome/Edge install event
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowButton(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    window.addEventListener("appinstalled", () => {
      setShowButton(false);
      setDeferredPrompt(null);
    });

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt,
      );
    };
  }, []);

  const handleInstallClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }

    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
      setShowButton(false);
    }
    setDeferredPrompt(null);
  };

  if (!showButton) return null;

  return (
    <>
      {/* Top Banner Install Button */}
      <div className="bg-emerald-950 text-white px-4 py-2.5 flex items-center justify-between border-b border-emerald-800">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-emerald-100">
            मोबाईलवर ॲप म्हणून वापरा
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleInstallClick}
            className="bg-amber-400 hover:bg-amber-300 text-gray-950 px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-xs"
          >
            <Download className="w-3.5 h-3.5" /> ॲप इन्स्टॉल करा
          </button>
          <button
            onClick={() => setShowButton(false)}
            className="text-emerald-300 hover:text-white p-1"
            title="बंद करा"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* iPhone Safari Guide Modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full space-y-3 text-gray-900 shadow-2xl">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-base">iPhone वर ॲप इन्स्टॉल करा</h3>
              <button onClick={() => setShowIOSGuide(false)}>
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed">
              १. खालील ब्राउझर बारमध्ये{" "}
              <Share className="w-3.5 h-3.5 inline text-blue-600" />{" "}
              <strong>Share</strong> बटण दाबा.
              <br />
              २. खाली स्क्रोल करून <strong>"Add to Home Screen"</strong> निवडा.
              <br />
              ३. वरती <strong>Add</strong> दाबा.
            </p>
            <button
              onClick={() => setShowIOSGuide(false)}
              className="w-full bg-emerald-700 text-white font-bold py-2.5 rounded-xl text-xs"
            >
              समजले
            </button>
          </div>
        </div>
      )}
    </>
  );
}

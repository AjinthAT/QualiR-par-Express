import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import DesktopDashboard from './components/DesktopDashboard';
import MobileCapture from './components/MobileCapture';
import QrModal from './components/QrModal';
import { Check, Sparkles } from 'lucide-react';

export default function App() {
  // Mode: 'desktop' or 'mobile' (auto-detected if ?mode=mobile in URL)
  const [mode, setMode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('mode') === 'mobile' ? 'mobile' : 'desktop';
  });

  const [captures, setCaptures] = useState([]);
  const [networkInfo, setNetworkInfo] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const wsRef = useRef(null);

  // Show Toast helper
  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // Play audio alert on new capture received on Desktop
  const playAlertSound = () => {
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.exponentialRampToValueAtTime(880, audioCtx.currentTime + 0.15); // A5
      gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    } catch (e) {
      // Audio autoplay might be blocked before first user click
    }
  };

  // Fetch captures from server
  const fetchCaptures = async () => {
    try {
      const res = await fetch('/api/captures');
      if (res.ok) {
        const data = await res.json();
        setCaptures(data);
      }
    } catch (err) {
      console.error('Error fetching captures:', err);
    }
  };

  // Fetch network info for QR code
  const fetchNetworkInfo = async () => {
    try {
      const res = await fetch('/api/network-info');
      if (res.ok) {
        const data = await res.json();
        setNetworkInfo(data);
      }
    } catch (err) {
      console.error('Error fetching network info:', err);
    }
  };

  // Setup WebSocket connection for live sync
  useEffect(() => {
    fetchCaptures();
    fetchNetworkInfo();

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}`;

    function connectWs() {
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        setIsConnected(true);
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          if (data.type === 'NEW_CAPTURE') {
            setCaptures((prev) => [data.capture, ...prev]);
            showToast(`📸 Nouveau Mac capturé : SN ${data.capture.serialNumber}`);
            playAlertSound();
          } else if (data.type === 'UPDATE_CAPTURE') {
            setCaptures((prev) =>
              prev.map((c) => (c.id === data.capture.id ? data.capture : c))
            );
          } else if (data.type === 'DELETE_CAPTURE') {
            setCaptures((prev) => prev.filter((c) => c.id !== data.id));
          }
        } catch (err) {
          console.error('WS Error processing message:', err);
        }
      };

      ws.onclose = () => {
        setIsConnected(false);
        // Attempt reconnect after 3 seconds
        setTimeout(connectWs, 3000);
      };

      ws.onerror = () => {
        setIsConnected(false);
      };
    }

    connectWs();

    return () => {
      if (wsRef.current) wsRef.current.close();
    };
  }, []);

  // Update capture status
  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await fetch(`/api/captures/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        const updated = await res.json();
        setCaptures((prev) => prev.map((c) => (c.id === id ? updated : c)));
        showToast(`Statut mis à jour`);
      }
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Delete capture
  const handleDeleteCapture = async (id) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cette fiche Mac ?')) return;

    try {
      const res = await fetch(`/api/captures/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        setCaptures((prev) => prev.filter((c) => c.id !== id));
        showToast('Fiche Mac supprimée');
      }
    } catch (err) {
      console.error('Failed to delete capture:', err);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      
      {/* Top Navbar */}
      <Header
        mode={mode}
        setMode={setMode}
        isConnected={isConnected}
        onOpenQr={() => setIsQrOpen(true)}
      />

      {/* Main View Container */}
      <main className="flex-1 pb-16">
        {mode === 'desktop' ? (
          <DesktopDashboard
            captures={captures}
            onUpdateStatus={handleUpdateStatus}
            onDelete={handleDeleteCapture}
            onOpenQr={() => setIsQrOpen(true)}
            networkInfo={networkInfo}
            onShowToast={showToast}
            onRefresh={fetchCaptures}
          />
        ) : (
          <MobileCapture
            captures={captures}
            onUploadSuccess={() => {
              fetchCaptures();
              showToast('Mac transmis avec succès au PC !');
            }}
          />
        )}
      </main>

      {/* QR Code pairing Modal */}
      <QrModal
        isOpen={isQrOpen}
        onClose={() => setIsQrOpen(false)}
        networkInfo={networkInfo}
      />

      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-toast">
          <div className="bg-slate-900/95 border border-cyan-500/40 text-cyan-300 text-xs font-semibold px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Check className="w-3.5 h-3.5" />
            </div>
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

    </div>
  );
}

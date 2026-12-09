import React, { useState, useEffect } from 'react';
import { MapPin, Navigation, X, Check } from 'lucide-react';
import { QUICK_INDIAN_HUBS } from '../data/sportsCatalog';
import { isValidIndianPincode } from '../utils/storage';

export function LocationModal({ isOpen, onClose, pinnedLocation, onSaveLocation }) {
  const [pincode, setPincode] = useState(pinnedLocation?.pincode || '');
  const [city, setCity] = useState(pinnedLocation?.city || '');
  const [area, setArea] = useState(pinnedLocation?.area || '');
  const [gpsCoords, setGpsCoords] = useState(pinnedLocation?.coords || null);
  const [gpsStatus, setGpsStatus] = useState('');
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setPincode(pinnedLocation?.pincode || '');
      setCity(pinnedLocation?.city || '');
      setArea(pinnedLocation?.area || '');
      setGpsCoords(pinnedLocation?.coords || null);
      setError('');
      setGpsStatus('');
    }
  }, [isOpen, pinnedLocation]);

  if (!isOpen) return null;

  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser. Please enter your 6-digit Indian pincode.');
      return;
    }

    setDetecting(true);
    setError('');
    setGpsStatus('Requesting GPS coordinates...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(4));
        const lng = Number(position.coords.longitude.toFixed(4));
        setGpsCoords({ lat, lng });
        setDetecting(false);
        setGpsStatus(`GPS locked (${lat}° N, ${lng}° E). Confirm your Pincode and City below.`);
        if (!city) setCity('Bengaluru');
        if (!area) setArea(`GPS Zone (${lat}, ${lng})`);
        if (!pincode) setPincode('560001');
      },
      (geoErr) => {
        setDetecting(false);
        setGpsStatus('');
        setError(
          geoErr.code === 1
            ? 'Location permission denied. Enter your 6-digit Indian pincode manually.'
            : 'Unable to fetch GPS signal. Please enter your 6-digit Indian pincode manually.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSelectHub = (hub) => {
    setPincode(hub.pincode);
    setCity(hub.city);
    setArea(hub.area);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!isValidIndianPincode(pincode)) {
      setError('Please enter a valid 6-digit Indian pincode (e.g., 560001).');
      return;
    }
    if (!city.trim()) {
      setError('Please enter your City or Town.');
      return;
    }

    onSaveLocation({
      pincode: pincode.trim(),
      city: city.trim(),
      area: area.trim() || `${city.trim()}, India`,
      coords: gpsCoords || null,
      updatedAt: new Date().toISOString(),
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pin Your Delivery Location"
    >
      <div className="w-full max-w-lg bg-white border border-[#111111] shadow-xl max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-[#E5E7EB] shrink-0">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#111111]" />
            <h2 className="font-display text-xl font-bold uppercase tracking-wide text-[#111111]">
              Pin Your Delivery Area
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#6B7280] hover:text-[#111111] border border-transparent hover:border-[#E5E7EB]"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-5 overflow-y-auto">
          {/* GPS Auto-Detect */}
          <div className="p-4 bg-[#F5F5F7] border border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#111111]">
                Browser GPS Detection
              </p>
              <p className="text-xs text-[#6B7280] mt-0.5">
                Auto-detect your coordinates for courier serviceability across 19,000+ Indian pincodes.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDetectGps}
              disabled={detecting}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 bg-white border border-[#111111] text-xs font-semibold text-[#111111] hover:bg-[#111111] hover:text-white transition-colors shrink-0 disabled:opacity-50"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{detecting ? 'Detecting...' : 'Auto-Detect GPS'}</span>
            </button>
          </div>

          {gpsStatus && (
            <div className="px-3.5 py-2.5 bg-[#F5F5F7] border-l-2 border-[#111111] text-xs text-[#111111] flex items-center gap-2">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{gpsStatus}</span>
            </div>
          )}

          {error && (
            <div className="px-3.5 py-2.5 bg-red-50 border border-red-200 text-xs text-red-800 font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                6-Digit Pincode *
              </label>
              <input
                type="text"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))}
                placeholder="e.g. 600001"
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm font-medium"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
                City / District *
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Chennai"
                className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#111111] mb-1.5">
              Area / Street / Landmark
            </label>
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="e.g. Indiranagar 100ft Road"
              className="w-full px-3.5 py-2.5 border border-[#E5E7EB] focus:border-[#111111] focus:outline-none text-sm"
            />
          </div>

          {/* Quick Hubs */}
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6B7280] mb-2">
              Quick Select Major Hubs
            </p>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_INDIAN_HUBS.map((hub) => (
                <button
                  key={hub.pincode}
                  type="button"
                  onClick={() => handleSelectHub(hub)}
                  className={`px-2.5 py-1 text-xs border transition-colors ${
                    pincode === hub.pincode
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-[#374151] border-[#E5E7EB] hover:border-[#111111]'
                  }`}
                >
                  {hub.city} ({hub.pincode})
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5E7EB]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#4B5563] hover:text-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-[#111111] hover:bg-[#27272A] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
            >
              Confirm Delivery Pin
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Check, LocateFixed, MapPin, Plus, X } from 'lucide-react';
import { LiveGpsState, SavedAddress } from '../types';

interface AddressModalProps {
  isOpen: boolean;
  onClose: () => void;
  addresses: SavedAddress[];
  selectedAddressId: string;
  onSelectAddress: (address: SavedAddress) => void;
  onAddAddress: (address: SavedAddress) => void;
  liveGps: LiveGpsState;
  onConnectGps: () => void;
}

export const AddressModal: React.FC<AddressModalProps> = ({
  isOpen,
  onClose,
  addresses,
  selectedAddressId,
  onSelectAddress,
  onAddAddress,
  liveGps,
  onConnectGps,
}) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');
  const [apt, setApt] = useState('');
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');

  if (!isOpen) return null;

  const handleUseRealGps = () => {
    setGpsError('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setGpsError('Geolocation is not supported in this browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        const acc = Math.round(pos.coords.accuracy);
        const gpsAddress: SavedAddress = {
          id: 'addr-live-gps',
          label: 'Current GPS Location',
          street: `${lat.toFixed(5)}°, ${lng.toFixed(5)}°`,
          apt: `Live GPS (±${acc}m)`,
          etaMins: '20-25 mins',
          coords: { lat, lng },
        };
        onConnectGps();
        onAddAddress(gpsAddress);
        setGpsLoading(false);
        onClose();
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(
          err.code === err.PERMISSION_DENIED
            ? 'Location permission was denied. Please allow location access in your browser.'
            : 'Unable to acquire GPS signal right now. Please try again.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  const handleSaveNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !street.trim()) return;
    const newAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: label.trim(),
      street: street.trim(),
      apt: apt.trim() || 'Front Door',
      etaMins: '25-30 mins',
      coords:
        liveGps.status === 'connected' &&
        liveGps.lat !== null &&
        liveGps.lng !== null
          ? { lat: liveGps.lat, lng: liveGps.lng }
          : undefined,
    };
    onAddAddress(newAddr);
    setLabel('');
    setStreet('');
    setApt('');
    setShowAddForm(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-[#ffffff] dark:bg-[#171B26] border-t sm:border border-black/5 dark:border-[#2A3347] rounded-t-3xl sm:rounded-2xl p-5 shadow-2xl animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#bb0027] dark:text-[#E31837]" />
            <h2 className="text-lg font-bold text-[#141b2b] dark:text-[#F8FAFC]">
              Delivery Location
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close address modal"
            className="w-9 h-9 rounded-full bg-[#f1f3ff] dark:bg-[#1E293B] text-[#141b2b] dark:text-[#F8FAFC] flex items-center justify-center hover:bg-[#e1e8fd] dark:hover:bg-[#334155] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Connect Real GPS Quick Action */}
        <div className="mb-3">
          <button
            type="button"
            onClick={handleUseRealGps}
            disabled={gpsLoading}
            className="w-full p-3 rounded-xl bg-[#e1e8fd]/70 dark:bg-[#1E293B] border border-[#006491]/20 dark:border-[#8cceff]/25 hover:bg-[#e1e8fd] dark:hover:bg-[#26334d] transition-colors flex items-center justify-between gap-3 text-left disabled:opacity-60"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-lg bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e] flex items-center justify-center shrink-0">
                <LocateFixed className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                  {gpsLoading ? 'Detecting Real GPS...' : 'Use My Real GPS Location'}
                </p>
                <p className="text-xs text-[#40484e] dark:text-[#94A3B8] truncate font-mono tabular-nums">
                  {liveGps.status === 'connected' &&
                  liveGps.lat !== null &&
                  liveGps.lng !== null
                    ? `Live: ${liveGps.lat.toFixed(5)}°, ${liveGps.lng.toFixed(5)}° (±${Math.round(liveGps.accuracy ?? 0)}m)`
                    : 'Pinpoint exact coordinates via browser GPS'}
                </p>
              </div>
            </div>
            <span className="text-xs font-extrabold text-[#006491] dark:text-[#8cceff] shrink-0">
              {gpsLoading ? 'Syncing' : 'Connect'}
            </span>
          </button>
          {gpsError && (
            <p className="text-xs font-semibold text-[#bb0027] dark:text-[#ff6b81] mt-1.5 px-1">
              {gpsError}
            </p>
          )}
        </div>

        <div className="space-y-2.5 max-h-[48vh] overflow-y-auto">
          {addresses.map((addr) => {
            const isSelected = addr.id === selectedAddressId;
            return (
              <button
                key={addr.id}
                type="button"
                onClick={() => {
                  onSelectAddress(addr);
                  onClose();
                }}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 ${
                  isSelected
                    ? 'bg-[#c9e6ff]/40 dark:bg-[#0078ae]/20 border-[#006491] dark:border-[#8cceff]'
                    : 'bg-[#f1f3ff] dark:bg-[#0B0F19] border-transparent dark:border-[#2A3347] hover:bg-[#e9edff] dark:hover:bg-[#1E2433]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-[#141b2b] dark:text-[#F8FAFC]">
                      {addr.label}
                    </span>
                    <span className="text-xs text-[#006c47] dark:text-emerald-400 font-semibold">
                      · {addr.etaMins}
                    </span>
                  </div>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8] truncate mt-0.5">
                    {addr.street}, {addr.apt}
                  </p>
                </div>
                {isSelected && (
                  <span className="w-6 h-6 rounded-full bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#001e2f] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {showAddForm ? (
          <form onSubmit={handleSaveNew} className="mt-4 pt-4 border-t border-black/10 dark:border-[#2A3347] space-y-3">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                required
                placeholder="Label (e.g. Friend's)"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] text-sm text-[#141b2b] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#006491]"
              />
              <input
                type="text"
                placeholder="Apt / Suite"
                value={apt}
                onChange={(e) => setApt(e.target.value)}
                className="px-3 py-2.5 rounded-lg bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] text-sm text-[#141b2b] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#006491]"
              />
            </div>
            <input
              type="text"
              required
              placeholder="Street address"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] text-sm text-[#141b2b] dark:text-[#F8FAFC] focus:outline-none focus:ring-2 focus:ring-[#006491]"
            />
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 py-2.5 rounded-full bg-[#e9edff] dark:bg-[#1E293B] text-[#141b2b] dark:text-[#F8FAFC] text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-2.5 rounded-full bg-[#006491] dark:bg-[#0078ae] text-white text-sm font-bold"
              >
                Save Address
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setShowAddForm(true)}
            className="mt-4 w-full py-2.5 rounded-full bg-[#e1e8fd] dark:bg-[#1E293B] hover:bg-[#dce2f7] dark:hover:bg-[#26334d] text-[#004b6e] dark:text-[#8cceff] text-sm font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <Plus className="w-4 h-4" />
            <span>Add New Address</span>
          </button>
        )}
      </div>
    </div>
  );
};

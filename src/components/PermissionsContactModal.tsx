import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  CheckCircle2,
  Contact,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  LiveGpsState,
  OrderContactDetails,
  OrderPermissions,
  PermissionStatus,
} from '../types';

interface PermissionsContactModalProps {
  isOpen: boolean;
  orderId: string;
  initialContact: OrderContactDetails;
  initialPermissions: OrderPermissions;
  addressLabel: string;
  liveGps: LiveGpsState;
  onConnectGps: () => void;
  onDisconnectGps: () => void;
  onClose: () => void;
  onSave: (
    contact: OrderContactDetails,
    permissions: OrderPermissions
  ) => void;
}

export const PermissionsContactModal: React.FC<PermissionsContactModalProps> = ({
  isOpen,
  orderId,
  initialContact,
  initialPermissions,
  addressLabel,
  liveGps,
  onConnectGps,
  onDisconnectGps,
  onClose,
  onSave,
}) => {
  const [contact, setContact] = useState<OrderContactDetails>(initialContact);
  const [permissions, setPermissions] =
    useState<OrderPermissions>(initialPermissions);
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');

  // Camera permission & live preview stream state
  const [cameraRequesting, setCameraRequesting] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [contactPickerMsg, setContactPickerMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setContact(initialContact);
      setPermissions(initialPermissions);
      setLocationError('');
      setCameraError('');
      setContactPickerMsg('');
      setErrorMsg('');
    } else {
      stopCameraStream();
    }
    return () => {
      stopCameraStream();
    };
  }, [isOpen, initialContact, initialPermissions, stopCameraStream]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraActive]);

  if (!isOpen) return null;

  const requestLocationPermission = () => {
    setLocationError('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationError('Geolocation is not available in this browser.');
      setPermissions((prev) => ({
        ...prev,
        location: 'denied',
        sharedCoords: undefined,
      }));
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setPermissions((prev) => ({
          ...prev,
          location: 'granted',
          sharedCoords: {
            lat,
            lng,
            label: `${addressLabel} (Live GPS)`,
          },
        }));
        onConnectGps();
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        setPermissions((prev) => ({
          ...prev,
          location: 'denied',
          sharedCoords: undefined,
        }));
        setLocationError(
          err.code === err.PERMISSION_DENIED
            ? 'Browser blocked location access. Enable location permission to share real GPS.'
            : 'Unable to acquire a real GPS lock right now.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 10000 }
    );
  };

  const handleSetLocationStatus = (status: PermissionStatus) => {
    if (status === 'granted') {
      requestLocationPermission();
    } else {
      setLocationError('');
      onDisconnectGps();
      setPermissions((prev) => ({
        ...prev,
        location: status,
        sharedCoords: undefined,
      }));
    }
  };

  const requestCameraPermission = async () => {
    setCameraError('');
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setCameraError('Camera API is not supported in this browser.');
      setPermissions((prev) => ({ ...prev, camera: 'denied' }));
      return;
    }

    stopCameraStream();
    setCameraRequesting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setPermissions((prev) => ({ ...prev, camera: 'granted' }));
    } catch (err) {
      const domErr = err as { name?: string };
      setPermissions((prev) => ({ ...prev, camera: 'denied' }));
      setCameraError(
        domErr?.name === 'NotAllowedError'
          ? 'Camera permission denied. Allow camera access in your browser to take a drop-off photo.'
          : 'No active camera device found or camera is currently unavailable.'
      );
    } finally {
      setCameraRequesting(false);
    }
  };

  const handleSetCameraStatus = (status: PermissionStatus) => {
    if (status === 'granted') {
      void requestCameraPermission();
    } else {
      setCameraError('');
      stopCameraStream();
      setPermissions((prev) => ({
        ...prev,
        camera: status,
        doorstepPhotoDataUrl: undefined,
      }));
    }
  };

  const handleCaptureDoorstepPhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    setPermissions((prev) => ({
      ...prev,
      camera: 'granted',
      doorstepPhotoDataUrl: dataUrl,
    }));
    stopCameraStream();
  };

  const handlePickDeviceContact = async () => {
    setContactPickerMsg('');
    const navWithContacts = navigator as Navigator & {
      contacts?: {
        select: (
          properties: string[],
          options?: { multiple?: boolean }
        ) => Promise<Array<{ name?: string[]; tel?: string[]; email?: string[] }>>;
      };
    };

    if (navWithContacts.contacts?.select) {
      try {
        const picked = await navWithContacts.contacts.select(
          ['name', 'tel', 'email'],
          { multiple: false }
        );
        const first = picked?.[0];
        if (first) {
          setContact((prev) => ({
            ...prev,
            name: first.name?.[0] || prev.name,
            phone: first.tel?.[0] || prev.phone,
            email: first.email?.[0] || prev.email,
          }));
          setContactPickerMsg('Contact imported from device address book.');
          return;
        }
      } catch {
        setContactPickerMsg('Contact picker canceled. Enter details manually below.');
        return;
      }
    } else {
      setContactPickerMsg(
        'Device Contact Picker is only supported on mobile browsers — please enter contact details below.'
      );
    }
  };

  const handleRequestNotifications = async (status: PermissionStatus) => {
    if (
      status === 'granted' &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      typeof Notification.requestPermission === 'function'
    ) {
      try {
        await Promise.race([
          Notification.requestPermission(),
          new Promise((res) => setTimeout(res, 800)),
        ]);
      } catch {
        // Ignore iframe permission restriction; keep explicit in-app consent
      }
    }
    setPermissions((prev) => ({ ...prev, notifications: status }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.name.trim() || !contact.phone.trim()) {
      setErrorMsg('Please enter your name and mobile number for delivery updates.');
      return;
    }
    stopCameraStream();
    onSave(
      {
        ...contact,
        name: contact.name.trim(),
        phone: contact.phone.trim(),
        alternatePhone: contact.alternatePhone?.trim() || '',
        email: contact.email.trim(),
        deliveryNote: contact.deliveryNote?.trim() || '',
      },
      permissions
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 dark:bg-[#060911]/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => {
        stopCameraStream();
        onClose();
      }}
    >
      <div
        className="w-full sm:max-w-lg bg-white dark:bg-[#171B26] border-t sm:border border-black/10 dark:border-[#2A3347] rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden animate-slide-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-black/5 dark:border-[#2A3347] flex items-center justify-between">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#006491] dark:text-[#8cceff]">
              Order #{orderId}
            </span>
            <h2 className="text-lg font-extrabold text-[#141b2b] dark:text-[#F8FAFC]">
              Permissions &amp; Contact Details
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              onClose();
            }}
            aria-label="Close permissions and contact modal"
            className="w-9 h-9 rounded-full bg-[#f1f3ff] dark:bg-[#1E293B] flex items-center justify-center text-[#141b2b] dark:text-[#F8FAFC]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-5">
          {/* Permission Requests */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#40484e] dark:text-[#94A3B8]">
                Delivery Permissions
              </h3>
              <span className="text-[11px] font-semibold text-[#006c47] dark:text-emerald-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Private &amp; Encrypted</span>
              </span>
            </div>

            {/* 1. Location Sharing Permission */}
            <div className="p-3.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] space-y-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    Share Real GPS Location
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                    Lets the rider &amp; Google Map pinpoint your exact door.
                  </p>
                  {permissions.location === 'granted' &&
                    (permissions.sharedCoords ||
                      (liveGps.lat !== null && liveGps.lng !== null)) && (
                      <p className="text-[11px] font-mono font-semibold text-[#006c47] dark:text-emerald-400 mt-1 tabular-nums">
                        Pinned:{' '}
                        {(permissions.sharedCoords?.lat ?? liveGps.lat ?? 0).toFixed(5)}°,{' '}
                        {(permissions.sharedCoords?.lng ?? liveGps.lng ?? 0).toFixed(5)}°
                        {liveGps.accuracy ? ` (±${Math.round(liveGps.accuracy)}m)` : ''}
                      </p>
                    )}
                  {locationError && (
                    <p className="text-[11px] font-semibold text-[#bb0027] dark:text-[#ff6b81] mt-1">
                      {locationError}
                    </p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetLocationStatus('granted')}
                  disabled={locating}
                  className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.location === 'granted'
                      ? 'bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#004b6e] dark:text-[#8cceff]'
                  }`}
                >
                  {locating
                    ? 'Locating...'
                    : permissions.location === 'granted'
                      ? 'Location Allowed'
                      : 'Allow Location'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetLocationStatus('denied')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.location === 'denied'
                      ? 'bg-[#bb0027] text-white'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {permissions.location === 'denied' ? 'Denied' : 'Not Now'}
                </button>
              </div>
            </div>

            {/* 2. Camera Permission + Doorstep Photo Capture */}
            <div className="p-3.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] space-y-2.5">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] flex items-center justify-center shrink-0 mt-0.5">
                  <Camera className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    Camera Access (Doorstep / Drop Landmark)
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                    Snap your gate or doorstep photo so the rider finds you effortlessly.
                  </p>
                  {cameraError && (
                    <p className="text-[11px] font-semibold text-[#bb0027] dark:text-[#ff6b81] mt-1">
                      {cameraError}
                    </p>
                  )}
                </div>
              </div>

              {/* Live Camera Preview */}
              {cameraActive && (
                <div className="rounded-xl overflow-hidden bg-black border border-black/15 dark:border-[#2A3347] space-y-2 p-2">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-40 object-cover rounded-lg"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCaptureDoorstepPhoto}
                      className="flex-1 py-2 px-3 rounded-lg bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950 text-xs font-bold"
                    >
                      Capture Doorstep Photo
                    </button>
                    <button
                      type="button"
                      onClick={stopCameraStream}
                      className="py-2 px-3 rounded-lg bg-[#1E293B] text-white text-xs font-semibold"
                    >
                      Close Camera
                    </button>
                  </div>
                </div>
              )}

              {/* Captured Doorstep Photo Preview */}
              {permissions.doorstepPhotoDataUrl && !cameraActive && (
                <div className="flex items-center justify-between gap-3 p-2 rounded-lg bg-white dark:bg-[#171B26] border border-black/5 dark:border-[#2A3347]">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src={permissions.doorstepPhotoDataUrl}
                      alt="Captured doorstep landmark"
                      className="w-12 h-12 rounded-lg object-cover shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#006c47] dark:text-emerald-400">
                        Doorstep Photo Attached
                      </p>
                      <p className="text-[11px] text-[#40484e] dark:text-[#94A3B8] truncate">
                        Shared with rider for handover
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Remove doorstep photo"
                    onClick={() =>
                      setPermissions((prev) => ({
                        ...prev,
                        doorstepPhotoDataUrl: undefined,
                      }))
                    }
                    className="p-2 rounded-lg text-[#bb0027] dark:text-[#ff6b81] hover:bg-[#ffdad6]/40"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleSetCameraStatus('granted')}
                  disabled={cameraRequesting}
                  className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.camera === 'granted'
                      ? 'bg-[#006c47] dark:bg-emerald-500 text-white dark:text-slate-950'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#004b6e] dark:text-[#8cceff]'
                  }`}
                >
                  {cameraRequesting
                    ? 'Starting Camera...'
                    : permissions.camera === 'granted'
                      ? cameraActive
                        ? 'Camera Active'
                        : 'Camera Allowed (Open)'
                      : 'Allow Camera'}
                </button>
                <button
                  type="button"
                  onClick={() => handleSetCameraStatus('denied')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.camera === 'denied'
                      ? 'bg-[#bb0027] text-white'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {permissions.camera === 'denied' ? 'Denied' : 'Not Now'}
                </button>
              </div>
            </div>

            {/* 3. Live Status Notifications */}
            <div className="p-3.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] space-y-2.5">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] flex items-center justify-center shrink-0 mt-0.5">
                  <Bell className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    Status &amp; Payment Feed Alerts
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                    Receive real-time oven, dispatch, and INR receipt updates.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleRequestNotifications('granted')}
                  className={`flex-1 min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.notifications === 'granted'
                      ? 'bg-[#006491] dark:bg-[#8cceff] text-white dark:text-[#00344e]'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#004b6e] dark:text-[#8cceff]'
                  }`}
                >
                  {permissions.notifications === 'granted'
                    ? 'Alerts Allowed'
                    : 'Allow Alerts'}
                </button>
                <button
                  type="button"
                  onClick={() => handleRequestNotifications('denied')}
                  className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-bold transition-colors whitespace-nowrap ${
                    permissions.notifications === 'denied'
                      ? 'bg-[#bb0027] text-white'
                      : 'bg-white dark:bg-[#171B26] border border-black/10 dark:border-[#2A3347] text-[#40484e] dark:text-[#94A3B8]'
                  }`}
                >
                  {permissions.notifications === 'denied' ? 'Muted' : 'Mute'}
                </button>
              </div>
            </div>

            {/* 4. Rider Contact Permission Switch */}
            <div className="p-3.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-transparent dark:border-[#2A3347] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-[#e1e8fd] dark:bg-[#1E293B] text-[#004b6e] dark:text-[#8cceff] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-[#141b2b] dark:text-[#F8FAFC]">
                    Allow Rider to Call or Text
                  </p>
                  <p className="text-xs text-[#40484e] dark:text-[#94A3B8]">
                    Masked number keeps your mobile private
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={permissions.riderContact}
                aria-label="Allow rider contact permission"
                onClick={() =>
                  setPermissions((prev) => ({
                    ...prev,
                    riderContact: !prev.riderContact,
                  }))
                }
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 ${
                  permissions.riderContact
                    ? 'bg-[#006c47] dark:bg-emerald-500'
                    : 'bg-[#dce2f7] dark:bg-[#334155]'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                    permissions.riderContact ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Contact Details Form */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-[#40484e] dark:text-[#94A3B8]">
                Contact Details
              </h3>
              <button
                type="button"
                onClick={handlePickDeviceContact}
                className="text-xs font-bold text-[#006491] dark:text-[#8cceff] hover:underline flex items-center gap-1"
              >
                <Contact className="w-3.5 h-3.5" />
                <span>Pick from Contacts</span>
              </button>
            </div>

            {contactPickerMsg && (
              <p className="text-[11px] font-semibold text-[#006491] dark:text-[#8cceff] bg-[#e1e8fd]/50 dark:bg-[#1E293B] px-3 py-1.5 rounded-lg">
                {contactPickerMsg}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-[#006491] dark:text-[#8cceff]" />
                  <span>Full Name *</span>
                </span>
                <input
                  type="text"
                  value={contact.name}
                  onChange={(e) =>
                    setContact((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Aarav Sharma"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#006491] dark:text-[#8cceff]" />
                  <span>Mobile Number *</span>
                </span>
                <input
                  type="tel"
                  value={contact.phone}
                  onChange={(e) =>
                    setContact((prev) => ({ ...prev, phone: e.target.value }))
                  }
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006491]"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#40484e] dark:text-[#94A3B8]" />
                  <span>Alternate Phone (Optional)</span>
                </span>
                <input
                  type="tel"
                  value={contact.alternatePhone || ''}
                  onChange={(e) =>
                    setContact((prev) => ({
                      ...prev,
                      alternatePhone: e.target.value,
                    }))
                  }
                  placeholder="+91 91234 56789"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-[#006491]"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-[#006491] dark:text-[#8cceff]" />
                  <span>Receipt Email</span>
                </span>
                <input
                  type="email"
                  value={contact.email}
                  onChange={(e) =>
                    setContact((prev) => ({ ...prev, email: e.target.value }))
                  }
                  placeholder="you@example.in"
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5 text-[#006491] dark:text-[#8cceff]" />
                <span>Landmark / Rider Contact Note</span>
              </span>
              <input
                type="text"
                value={contact.deliveryNote || ''}
                onChange={(e) =>
                  setContact((prev) => ({
                    ...prev,
                    deliveryNote: e.target.value,
                  }))
                }
                placeholder="e.g. Gate 2, call when at lobby"
                className="w-full px-3 py-2.5 rounded-xl bg-[#f1f3ff] dark:bg-[#0B0F19] border border-black/5 dark:border-[#2A3347] text-sm font-medium text-[#141b2b] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#006491]"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#141b2b] dark:text-[#CBD5E1] block">
                Arrival Contact Preference
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'call-on-arrival', label: 'Call on Arrival' },
                    { id: 'sms-only', label: 'SMS Only' },
                    { id: 'no-call', label: 'Silent Drop' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setContact((prev) => ({
                        ...prev,
                        preferredMethod: opt.id,
                      }))
                    }
                    className={`min-h-[40px] px-2.5 py-2 rounded-xl text-xs font-bold border transition-colors whitespace-nowrap ${
                      contact.preferredMethod === opt.id
                        ? 'bg-[#004b6e] dark:bg-[#8cceff] text-white dark:text-[#00344e] border-[#004b6e] dark:border-[#8cceff]'
                        : 'bg-[#f1f3ff] dark:bg-[#0B0F19] border-transparent dark:border-[#2A3347] text-[#40484e] dark:text-[#94A3B8]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {errorMsg && (
            <p className="text-xs font-bold text-[#bb0027] dark:text-[#ff6b81]">
              {errorMsg}
            </p>
          )}

          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onClose();
              }}
              className="px-4 min-h-[46px] rounded-full bg-[#f1f3ff] dark:bg-[#1E293B] text-[#40484e] dark:text-[#CBD5E1] text-sm font-bold whitespace-nowrap"
            >
              Skip
            </button>
            <button
              type="submit"
              className="flex-1 min-h-[46px] px-5 rounded-full bg-[#006c47] hover:bg-[#005135] dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 text-sm font-extrabold flex items-center justify-center gap-2 shadow-md whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Save Permissions &amp; Contact</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';

interface LicenseContextType {
  deviceId: string;
  isActivated: boolean;
  isTrial: boolean;
  trialDaysLeft: number;
  trialExpired: boolean;
  activationKey: string;
  activate: (key: string) => boolean;
  deactivate: () => void;
  generateActivationKey: (deviceId: string) => string;
}

const LicenseContext = createContext<LicenseContextType>({
  deviceId: '', isActivated: false, isTrial: true, trialDaysLeft: 7,
  trialExpired: false, activationKey: '',
  activate: () => false, deactivate: () => {},
  generateActivationKey: () => '',
});

const TRIAL_DAYS = 7;
const SECRET_SEED = 'MEDLAB-PRO-2026';

// Generate a device fingerprint from browser properties
function generateDeviceId(): string {
  const nav = window.navigator;
  const screen = window.screen;
  const raw = [
    nav.userAgent,
    nav.language,
    nav.hardwareConcurrency,
    screen.width,
    screen.height,
    screen.colorDepth,
    new Date().getTimezoneOffset(),
    nav.platform,
  ].join('|');

  // Simple hash
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  const hex = Math.abs(hash).toString(16).toUpperCase().padStart(8, '0');
  // Format as XXXX-XXXX-XXXX
  return `${hex.slice(0, 4)}-${hex.slice(4, 8)}-${Math.abs(hash >> 8).toString(16).toUpperCase().padStart(4, '0')}`;
}

// Generate a valid activation key for a given device ID
function computeActivationKey(deviceId: string): string {
  const input = deviceId + SECRET_SEED;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h2 = Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  const hash1 = ((h1 ^ h2) >>> 0).toString(16).toUpperCase().padStart(8, '0');
  const hash2 = ((h2 ^ h1) >>> 0).toString(16).toUpperCase().padStart(8, '0');
  return `ML-${hash1.slice(0, 4)}-${hash1.slice(4, 8)}-${hash2.slice(0, 4)}-${hash2.slice(4, 8)}`;
}

export function LicenseProvider({ children }: { children: ReactNode }) {
  const [deviceId] = useState(() => {
    const stored = localStorage.getItem('lms_device_id');
    if (stored) return stored;
    const id = generateDeviceId();
    localStorage.setItem('lms_device_id', id);
    return id;
  });

  const [trialStart] = useState(() => {
    const stored = localStorage.getItem('lms_trial_start');
    if (stored) return parseInt(stored);
    const now = Date.now();
    localStorage.setItem('lms_trial_start', String(now));
    return now;
  });

  const [activationKey, setActivationKey] = useState(() => localStorage.getItem('lms_activation_key') || '');
  const [isActivated, setIsActivated] = useState(false);

  // Calculate trial status
  const elapsed = Date.now() - trialStart;
  const trialDaysLeft = Math.max(0, TRIAL_DAYS - Math.floor(elapsed / (1000 * 60 * 60 * 24)));
  const trialExpired = trialDaysLeft <= 0;
  const isTrial = !isActivated;

  // Validate activation on mount and when key changes
  useEffect(() => {
    if (activationKey) {
      const validKey = computeActivationKey(deviceId);
      setIsActivated(activationKey === validKey);
    } else {
      setIsActivated(false);
    }
  }, [activationKey, deviceId]);

  const activate = useCallback((key: string) => {
    const trimmed = key.trim().toUpperCase();
    const validKey = computeActivationKey(deviceId);
    if (trimmed === validKey) {
      setActivationKey(trimmed);
      localStorage.setItem('lms_activation_key', trimmed);
      setIsActivated(true);
      return true;
    }
    return false;
  }, [deviceId]);

  const deactivate = useCallback(() => {
    setActivationKey('');
    localStorage.removeItem('lms_activation_key');
    setIsActivated(false);
  }, []);

  const generateActivationKey = useCallback((devId: string) => {
    return computeActivationKey(devId);
  }, []);

  return (
    <LicenseContext.Provider value={{
      deviceId, isActivated, isTrial, trialDaysLeft, trialExpired,
      activationKey, activate, deactivate, generateActivationKey,
    }}>
      {children}
    </LicenseContext.Provider>
  );
}

export const useLicense = () => useContext(LicenseContext);

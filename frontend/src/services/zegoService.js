// ZegoCloud Live Calling Integration Service

export const ZEGO_CONFIG = {
  getAppId: () => {
    return Number(localStorage.getItem('callpulse_zego_appid')) || 0;
  },
  getServerSecret: () => {
    return localStorage.getItem('callpulse_zego_secret') || '';
  },
  saveConfig: (appId, serverSecret) => {
    localStorage.setItem('callpulse_zego_appid', String(appId));
    localStorage.setItem('callpulse_zego_secret', serverSecret);
  }
};

/**
 * Generate a unique Room ID for a lead call session
 */
export const generateCallRoomId = (leadId) => {
  return `callpulse_lead_${leadId || 'general'}_${Date.now().toString().slice(-6)}`;
};

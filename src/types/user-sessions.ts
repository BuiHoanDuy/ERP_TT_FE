export interface Session {
  id: string;
  displayName: string;
  email: string;
  totalSessions: number;
  activeSessions: number;
}

export interface UserSession {
  id: string;
  userId: string;
  createdOn: string;
  device: string;
  email: string;
  status: "ACT" | "INA" | "ACTG" | "PND" | "BAN" | "DEL" | "EXP" | "REV";
  deviceInfo: string;
  ipAddress: string;
  userAgent: string;
  deviceId: string;
  deviceType: string;
  appName: string;
}

export interface Device {
  id: string;
  deviceId: string;
  deviceType: string;
  appName: string;
  status: string;
  ipAddress: string | null;
  lastAccessedOn: string | null;
  userId: string;
  sessionId: string | null;
  createdOn: string;
}

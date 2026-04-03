export interface UserDeviceStats {
  UserId: string;
  UserName: string;
  DisplayName: string;
  Email: string;
  Status: string;
  TotalDevice: number;
}

export interface UserDeviceSearchRequest {
  pageNum?: number;
  pageSize?: number;
  search?: string;
  sortBy?: string;
  sortDirection?: "asc" | "desc";
  status?: string;
}

// Legacy interface for backward compatibility
export interface UserDevice {
  id: string;
  deviceId: string;
  deviceType: string;
  appName: string;
  createdOn: string;
  status: string;
  userName?: string;
  userEmail?: string;
  [key: string]: any;
}
export interface HistoryDevice {
  DeviceId: string;
  DeviceType: string;
  AppName: string;
  IpAddress: string | null;
  LastAccessedOn: string | null;
  Status: string;
  CreatedOn: string;
}

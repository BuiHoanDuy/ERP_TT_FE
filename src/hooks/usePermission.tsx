import { useState, useEffect } from "react";
import { functions } from "@/types/app-functions";

interface Permission {
  id: string;
  name: string;
  module: string;
  section: string;
  count: number;
}

interface UsePermissionsReturn {
  permissions: Permission[];
  loading: boolean;
  error: string | null;
  getPermissionsByModule: (moduleName: string) => Permission[];
  getModules: () => string[];
  checkPermission: (permissionId: string, userPermissions: string[]) => boolean;
  getAllPermissionIds: () => string[];
}

export const usePermissions = (): UsePermissionsReturn => {
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setLoading(true);
      setError(null);

      // Chuyển đổi mock data thành permissions
      const allPermissions: Permission[] = [];

      Object.entries(functions).forEach(([moduleName, sections]) => {
        Object.entries(sections).forEach(([sectionName, items]) => {
          items.forEach((item, index) => {
            allPermissions.push({
              id: `${moduleName.toLowerCase().replace(/\s+/g, "-")}-${sectionName.toLowerCase().replace(/\s+/g, "-")}-${index}`,
              name: item,
              module: moduleName,
              section: sectionName,
              count: 0,
            });
          });
        });
      });

      setPermissions(allPermissions);
    } catch (err) {
      setError("Không thể tải danh sách quyền");
      console.error("Error loading permissions:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const getPermissionsByModule = (moduleName: string): Permission[] => {
    return permissions.filter((p) => p.module === moduleName);
  };

  const getModules = (): string[] => {
    return Array.from(new Set(permissions.map((p) => p.module)));
  };

  const checkPermission = (
    permissionId: string,
    userPermissions: string[]
  ): boolean => {
    return userPermissions.includes(permissionId);
  };

  const getAllPermissionIds = (): string[] => {
    return permissions.map((p) => p.id);
  };

  return {
    permissions,
    loading,
    error,
    getPermissionsByModule,
    getModules,
    checkPermission,
    getAllPermissionIds,
  };
};

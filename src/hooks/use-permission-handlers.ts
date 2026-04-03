import { useCallback } from "react";

export const usePermissionHandlers = (
  setSelectedPermissions: React.Dispatch<
    React.SetStateAction<Record<string, any>>
  >,
  setSelectedFunctionIds: React.Dispatch<React.SetStateAction<string[]>>
) => {
  const handleTogglePermission = useCallback(
    (functionId: string, permission: string) => {
      setSelectedPermissions((prev: any) => {
        const current = prev[functionId] || {
          create: false,
          read: false,
          update: false,
          delete: false,
        };
        const permissionKey = permission.toLowerCase();
        return {
          ...prev,
          [functionId]: {
            ...current,
            [permissionKey]: !current[permissionKey],
          },
        };
      });
    },
    [setSelectedPermissions]
  );

  const handleSelectFunction = useCallback(
    (functionId: string) => {
      setSelectedFunctionIds((prevSelectedIds) => {
        const isCurrentlySelected = prevSelectedIds.includes(functionId);

        setSelectedPermissions((prevPermissions: any) => ({
          ...prevPermissions,
          [functionId]: {
            create: !isCurrentlySelected,
            read: !isCurrentlySelected,
            update: !isCurrentlySelected,
            delete: !isCurrentlySelected,
          },
        }));

        if (isCurrentlySelected) {
          return prevSelectedIds.filter((id) => id !== functionId);
        } else {
          return [...prevSelectedIds, functionId];
        }
      });
    },
    [setSelectedFunctionIds, setSelectedPermissions]
  );

  return {
    handleTogglePermission,
    handleSelectFunction,
  };
};

export interface ModuleFeature {
  id: string;
  name: string;
  description: string;
}

export interface Module {
  id: string;
  name: string;
  description: string;
  features: ModuleFeature[];
}

export const modules: Module[] = [
  {
    id: "user-management",
    name: "User Management",
    description: "Manage users, roles, and permissions",
    features: [
      {
        id: "user-view",
        name: "View Users",
        description: "View list of users and their details",
      },
      {
        id: "user-create",
        name: "Create User",
        description: "Create new users",
      },
      {
        id: "user-edit",
        name: "Edit User",
        description: "Edit user details",
      },
      {
        id: "user-delete",
        name: "Delete User",
        description: "Delete users",
      },
      {
        id: "role-manage",
        name: "Manage Roles",
        description: "Create, edit, and delete roles",
      },
      {
        id: "role-assign",
        name: "Assign Roles",
        description: "Assign roles to users",
      },
    ],
  },
  {
    id: "inventory",
    name: "Inventory Management",
    description: "Manage inventory items and stock",
    features: [
      {
        id: "inventory-view",
        name: "View Inventory",
        description: "View inventory items and stock levels",
      },
      {
        id: "inventory-add",
        name: "Add Inventory",
        description: "Add new inventory items",
      },
      {
        id: "inventory-edit",
        name: "Edit Inventory",
        description: "Edit inventory items",
      },
      {
        id: "inventory-delete",
        name: "Delete Inventory",
        description: "Delete inventory items",
      },
      {
        id: "inventory-stock",
        name: "Manage Stock",
        description: "Update stock levels",
      },
    ],
  },
  {
    id: "sales",
    name: "Sales Management",
    description: "Manage sales and orders",
    features: [
      {
        id: "sales-view",
        name: "View Sales",
        description: "View sales records and reports",
      },
      {
        id: "sales-create",
        name: "Create Sale",
        description: "Create new sales orders",
      },
      {
        id: "sales-edit",
        name: "Edit Sale",
        description: "Edit sales orders",
      },
      {
        id: "sales-delete",
        name: "Delete Sale",
        description: "Delete sales orders",
      },
      {
        id: "sales-reports",
        name: "View Reports",
        description: "View sales reports and analytics",
      },
    ],
  },
  {
    id: "reports",
    name: "Reports",
    description: "Generate and view reports",
    features: [
      {
        id: "reports-view",
        name: "View Reports",
        description: "View all reports",
      },
      {
        id: "reports-generate",
        name: "Generate Reports",
        description: "Generate new reports",
      },
      {
        id: "reports-export",
        name: "Export Reports",
        description: "Export reports to different formats",
      },
    ],
  },
  {
    id: "settings",
    name: "System Settings",
    description: "Manage system settings and configuration",
    features: [
      {
        id: "settings-view",
        name: "View Settings",
        description: "View system settings",
      },
      {
        id: "settings-edit",
        name: "Edit Settings",
        description: "Edit system settings",
      },
      {
        id: "settings-backups",
        name: "Manage Backups",
        description: "Create and manage system backups",
      },
    ],
  },
];

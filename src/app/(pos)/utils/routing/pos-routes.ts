export const POS_ROUTES = {
  DEFAULT: "/pos",
  SERVICES: "/pos/services",
  DISCOUNT: "/pos/discount",
  PROMOTIONS: "/pos/promotions",
  SETTINGS: "/pos/settings",
  PRICE: "/pos/price",
  CUSTOMERS: "/pos/customers",
  RETURNS: "/pos/returns",
  ORDERS: "/pos/orders",
  REPORTS: "/pos/reports",
  ACTIONS: "/pos/actions",
  SHIFT: "/pos/shift",
  START_SHIFT: "/pos/shift/start-shift",
  END_SHIFT: "/pos/shift/end-shift",
} as const;

export function getPosRoutes() {
  return [
    {
      path: "/pos",
      name: "POS",
      description: "Point of Sale System",
    },
    {
      path: "/pos/dashboard",
      name: "Dashboard",
      description: "POS Dashboard",
    },
    {
      path: "/pos/sales",
      name: "Sales",
      description: "Sales Management",
    },
    {
      path: "/pos/inventory",
      name: "Inventory",
      description: "Inventory Management",
    },
  ];
}

export function isPosRoute(pathname: string): boolean {
  return pathname.startsWith("/pos");
}

export function getPosRouteName(pathname: string): string {
  const routes = getPosRoutes();
  const route = routes.find((r) => r.path === pathname);
  return route?.name || "POS";
}

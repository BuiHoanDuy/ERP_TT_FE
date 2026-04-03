export const getStatusStyle = (status: string) => {
  switch (status) {
    case "ACT":
      return "bg-green-100 text-green-700";
    case "INA":
      return "bg-gray-100 text-gray-700";
    case "BAN":
      return "bg-red-100 text-red-700";
    case "PND":
      return "bg-yellow-100 text-yellow-700";
    case "REV":
      return "bg-blue-100 text-blue-700";
    case "EXP":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export const getCustomerGroupColor = (customerGroup: string) => {
  switch (customerGroup) {
    case "WHOLESALE":
      return "bg-primary text-primary-foreground";
    case "REGULAR":
      return "bg-secondary text-secondary-foreground";
    case "VIP":
      return "bg-accent text-accent-foreground";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export const getCustomerRankColor = (customerRank: string) => {
  switch (customerRank) {
    case "GOLD":
      return "bg-yellow-100 text-yellow-700";
    case "SILVER":
      return "bg-gray-100 text-gray-700";
    case "BRONZE":
      return "bg-orange-100 text-orange-700";
    default:
      return "bg-muted text-muted-foreground";
  }
};

// Returns an array of the most recent N years, starting from the current year
export const getRecentYears = (count: number = 5): number[] => {
  const currentYear = new Date().getFullYear();
  return Array.from(
    { length: Math.max(0, count) },
    (_, index) => currentYear - index
  );
};

// Returns recent years formatted for select options: [{ label: "2025", value: "2025" }, ...]
export const getRecentYearsOptions = (
  count: number = 5
): { label: string; value: string }[] => {
  return getRecentYears(count).map((year) => ({
    label: String(year),
    value: String(year),
  }));
};

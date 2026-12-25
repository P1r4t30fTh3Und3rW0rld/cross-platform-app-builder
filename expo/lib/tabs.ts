export const pulseTabs = [
  { name: "index", title: "Overview", sf: { default: "house", selected: "house.fill" }, md: "home", web: "home" },
  { name: "activity", title: "Activity", sf: { default: "list.bullet", selected: "list.bullet" }, md: "receipt_long", web: "receipt_long" },
  { name: "inbox", title: "Inbox", sf: "tray", md: "inbox", web: "inbox" },
  { name: "budgets", title: "Rules & budgets", sf: "chart.bar", md: "bar_chart", web: "bar_chart" },
] as const;

export const accent = "#0F766E";
export const accentTint = "#E1F2EF";
import {
  Activity,
  BarChart3,
  Database,
  GitCompareArrows,
  Info,
  LayoutDashboard,
  ScanSearch,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  to: "/" | "/detect" | "/compare" | "/performance" | "/pso" | "/dataset" | "/about";
  label: string;
  icon: LucideIcon;
}

export const NAV_ITEMS: NavItem[] = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/detect", label: "Defect Detection", icon: ScanSearch },
  { to: "/compare", label: "Model Comparison", icon: GitCompareArrows },
  { to: "/performance", label: "Performance Analytics", icon: BarChart3 },
  { to: "/pso", label: "PSO Optimization", icon: Activity },
  { to: "/dataset", label: "Dataset Explorer", icon: Database },
  { to: "/about", label: "About Project", icon: Info },
];

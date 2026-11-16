import { Dashboard } from "@/components/app/dashboard";
import { getDashboardData } from "@/lib/analysis";

export default function ResultsPage() {
  return <Dashboard data={getDashboardData()} />;
}

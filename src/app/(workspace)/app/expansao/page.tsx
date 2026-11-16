import { Expansion } from "@/components/app/expansion";
import { getDashboardData } from "@/lib/analysis";

export default function ExpansionPage() {
  return <Expansion data={getDashboardData()} />;
}

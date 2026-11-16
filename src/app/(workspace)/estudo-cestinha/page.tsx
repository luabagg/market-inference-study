import { Presentation } from "@/components/advanced/presentation";
import { getMethodsData } from "@/lib/analysis";

export default function CestinhaStudyPage() {
  return <Presentation data={getMethodsData()} />;
}

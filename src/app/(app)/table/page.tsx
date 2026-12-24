import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import TablePage from "@/services/app/page/table";

export const metadata = buildMetadata({ title: "상차림", description: "요금에 들어 있는 식탁보와 식기, 더할 수 있는 꽃과 생일상, 빌려주는 물건을 보세요.", path: "/table" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <TablePage />
    </Suspense>
  );
}

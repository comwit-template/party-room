import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import TablePage from "@/services/app/page/table";

export const metadata = buildMetadata({ title: "상차림", description: "대관료에 포함된 식기와 이름표, 추가 상차림과 대여 물품의 요금을 확인하세요.", path: "/table" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <TablePage />
    </Suspense>
  );
}

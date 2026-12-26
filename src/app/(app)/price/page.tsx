import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PricePage from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "자리와 요금", description: "인원과 좌석 배치, 이용 시간에 따른 총액과 1인당 요금, 취소 시 환불 기준을 확인하세요.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PricePage />
    </Suspense>
  );
}

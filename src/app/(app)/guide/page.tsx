import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GuidePage from "@/services/app/page/guide";

export const metadata = buildMetadata({ title: "이용 안내", description: "음식 반입, 입실과 연장, 뒷정리, 환불 기준과 오시는 길을 확인하세요.", path: "/guide" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GuidePage />
    </Suspense>
  );
}

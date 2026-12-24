import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import GuidePage from "@/services/app/page/guide";

export const metadata = buildMetadata({ title: "이용 안내", description: "소리와 초를 쓰는 기준, 뒷정리와 취소, 오시는 길을 확인하세요.", path: "/guide" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <GuidePage />
    </Suspense>
  );
}

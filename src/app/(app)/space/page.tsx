import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SpacePage from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "한 팀만 쓰는 파티룸의 주방과 창가 자리, 좌석 배치별 이용 인원과 요금을 확인하세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SpacePage />
    </Suspense>
  );
}

import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import PricePage from "@/services/app/page/price";

export const metadata = buildMetadata({ title: "자리와 요금", description: "배치와 인원을 바꾸면 위에서 본 식탁에 의자가 놓이고, 총액과 한 사람 값이 바로 나와요.", path: "/price" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <PricePage />
    </Suspense>
  );
}

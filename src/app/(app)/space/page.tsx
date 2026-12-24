import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import SpacePage from "@/services/app/page/space";

export const metadata = buildMetadata({ title: "공간", description: "꽃무늬 벽지와 긴 식탁이 있는 방, 부엌과 창가 자리, 식탁을 놓는 세 가지 방법을 보세요.", path: "/space" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <SpacePage />
    </Suspense>
  );
}

"use client";

import { useSyncExternalStore } from "react";

// 방문 시점의 한국 날짜(YYYY-MM-DD). 정적 빌드 시점 날짜가 박히지 않도록 클라이언트에서만 읽고,
// 서버 렌더 값은 ""라 하이드레이션 불일치가 없다(첫 화면은 빈 값 → 마운트 직후 오늘 날짜).
const noopSubscribe = () => () => {};
const kstToday = () => new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);

export function useKstToday(): string {
  return useSyncExternalStore(noopSubscribe, kstToday, () => "");
}

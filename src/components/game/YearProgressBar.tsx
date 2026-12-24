import React, { useEffect, useRef } from "react";
import { SPEED_MS } from "./types";

interface Props {
  speed: number;
  active: boolean;
  hasPendingEvent: boolean;
  alive: boolean;
  resetToken: number;
  breatherUntil?: number;
  onQuarterElapsed: () => void;
}

/**
 * 시각 전용 분기 진행 바 (v3.0 Phase 1 센스리더 최적화).
 * 50ms setInterval 텍스트 갱신을 전면 제거하고 단일 setTimeout + CSS transition만 사용해
 * 가상커서 버퍼 재계산과 끊김 현상을 원천 차단한다 (aria-hidden="true" 유지).
 */
export default function YearProgressBar({
  speed,
  active,
  hasPendingEvent,
  alive,
  resetToken,
  breatherUntil = 0,
  onQuarterElapsed
}: Props) {
  const fillRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const secRef = useRef<HTMLSpanElement>(null);
  const cbRef = useRef(onQuarterElapsed);
  cbRef.current = onQuarterElapsed;

  useEffect(() => {
    const duration = SPEED_MS[speed] || SPEED_MS[1];
    const decimals = duration % 100 !== 0 ? 2 : 1;
    const durationLabel = `${(duration / 1000).toFixed(decimals)}초`;

    const setStatusText = (label: string, sec: string) => {
      if (labelRef.current) labelRef.current.textContent = label;
      if (secRef.current) secRef.current.textContent = sec;
    };

    const resetFill = (pct: string) => {
      if (!fillRef.current) return;
      fillRef.current.style.transition = "none";
      fillRef.current.style.width = pct;
    };

    if (!alive) {
      resetFill("0%");
      setStatusText("생애 종료", `0.0 / ${durationLabel}`);
      return;
    }
    if (hasPendingEvent) {
      resetFill("0%");
      setStatusText("사건 선택 대기 중", `0.0 / ${durationLabel}`);
      return;
    }
    if (!active || speed <= 0) {
      resetFill("0%");
      setStatusText("일시정지됨", `0.0 / ${durationLabel}`);
      return;
    }

    let stepTimer: number | null = null;
    let breatherTimer: number | null = null;
    let rafId: number | null = null;

    const startQuarterCycle = () => {
      setStatusText(`${speed}배속 자동 진행 중`, `분기당 ${durationLabel}`);
      resetFill("0%");
      rafId = window.requestAnimationFrame(() => {
        if (!fillRef.current) return;
        fillRef.current.style.transition = `width ${duration}ms linear`;
        fillRef.current.style.width = "100%";
      });
      stepTimer = window.setTimeout(() => {
        stepTimer = null;
        cbRef.current();
      }, duration);
    };

    const remBreather = breatherUntil > 0 ? Math.max(0, breatherUntil - performance.now()) : 0;
    if (remBreather > 0) {
      resetFill("0%");
      setStatusText("결과 확인 유예 중", `${(remBreather / 1000).toFixed(1)}초 후 재개`);
      breatherTimer = window.setTimeout(() => {
        breatherTimer = null;
        startQuarterCycle();
      }, remBreather);
    } else {
      startQuarterCycle();
    }

    return () => {
      if (stepTimer !== null) window.clearTimeout(stepTimer);
      if (breatherTimer !== null) window.clearTimeout(breatherTimer);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [resetToken, speed, active, alive, hasPendingEvent, breatherUntil]);

  return (
    <div className="year-progress-wrap" aria-hidden="true">
      <div className="year-progress-head">
        <span id="year-progress-label" ref={labelRef}>
          대기 중
        </span>
        <span id="year-progress-sec" ref={secRef}>
          분기당 20.0초
        </span>
      </div>
      <div className="year-progress-track">
        <div id="year-progress-fill" ref={fillRef} className="year-progress-fill" style={{ width: "0%" }} />
      </div>
    </div>
  );
}

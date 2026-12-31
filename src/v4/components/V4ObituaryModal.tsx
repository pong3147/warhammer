import React, { useEffect, useRef, useState } from "react";
import type { V4State } from "../types";

interface V4ObituaryModalProps {
  state: V4State;
  initialEpitaph: string;
  onSaveEpitaph: (text: string) => void;
  onDownloadText: () => void;
  onStartNew: () => void;
  onClose: () => void;
}

export default function V4ObituaryModal({
  state,
  initialEpitaph,
  onSaveEpitaph,
  onDownloadText,
  onStartNew,
  onClose
}: V4ObituaryModalProps) {
  const [epitaph, setEpitaph] = useState(initialEpitaph);
  const [savedNotice, setSavedNotice] = useState(false);
  const modalBoxRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Tab" && modalBoxRef.current) {
        const focusables = Array.from(
          modalBoxRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
          )
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const outsideModal = !active || !modalBoxRef.current.contains(active);

        if (e.shiftKey) {
          if (outsideModal || active === first || active === headingRef.current) {
            e.preventDefault();
            last.focus();
          }
        } else if (outsideModal || active === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const obit = state.obituary;
  if (!obit) return null;

  return (
    <div className="v4-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="v4-obit-heading">
      <div className="v4-modal-box" ref={modalBoxRef}>
        <h2 id="v4-obit-heading" ref={headingRef} tabIndex={-1} className="v4-char-title">
          {obit.truthHeadline}
        </h2>

        <div className="v4-obit-split">
          <section className="v4-obit-panel" aria-label="진실의 생애">
            <h3 className="v4-log-title">진실의 생애</h3>
            <p className="v4-log-text">{obit.truthSummary}</p>
            <p className="v4-log-sub">사인: {obit.causeOfDeath}</p>
            <p className="v4-log-sub">생애 서원: {obit.vowOutcome}</p>
            {obit.trialCleared && (
              <p className="v4-log-sub">제국 시련 달성 — 칭호 획득: {obit.trialRewardTitle}</p>
            )}
          </section>

          <section className="v4-obit-panel v4-obit-official" aria-label="제국 공식 왜곡 공보">
            <h3 className="v4-log-title">제국 공식 공보</h3>
            <p className="v4-log-text">{obit.officialRecord}</p>
          </section>
        </div>

        {(obit.survivedBonds.length > 0 || obit.fallenBonds.length > 0) && (
          <div className="v4-obit-panel">
            <h3 className="v4-log-title">생애의 결속 인연</h3>
            {obit.survivedBonds.length > 0 && (
              <p className="v4-log-sub">살아남은 인연: {obit.survivedBonds.join(", ")}</p>
            )}
            {obit.fallenBonds.length > 0 && (
              <p className="v4-log-sub">먼저 떠난 인연: {obit.fallenBonds.join(", ")}</p>
            )}
          </div>
        )}

        <form
          className="v4-obit-panel"
          onSubmit={(e) => {
            e.preventDefault();
            onSaveEpitaph(epitaph);
            setSavedNotice(true);
          }}
        >
          <label className="v4-field">
            <span className="v4-helm-label">선택형 1줄 추모 비문 (후속 생애 추모비에 각인됨)</span>
            <input
              id="v4-epitaph-input"
              type="text"
              className="v4-input"
              maxLength={140}
              value={epitaph}
              onChange={(e) => {
                setEpitaph(e.target.value);
                setSavedNotice(false);
              }}
              placeholder="남기고 싶은 한 줄을 적거나 비워 두십시오"
            />
          </label>
          <div className="v4-btn-row" style={{ marginTop: "0.5rem" }}>
            <button type="submit" className="v4-btn">
              추모 비문 저장
            </button>
            {savedNotice && <span className="v4-log-sub">비문이 저장되었습니다.</span>}
          </div>
        </form>

        <div className="v4-btn-row">
          <button type="button" id="btn-v4-obit-new" className="v4-btn v4-btn-primary" onClick={onStartNew}>
            새 운명 시작
          </button>
          <button type="button" className="v4-btn" onClick={onDownloadText}>
            전체 전기 .txt 내려받기
          </button>
          <button type="button" className="v4-btn" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}

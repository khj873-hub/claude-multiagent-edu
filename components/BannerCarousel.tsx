"use client";

import { useEffect, useState } from "react";

type Slide = { src: string; alt: string };

export default function BannerCarousel({ slides, interval = 5000 }: { slides: Slide[]; interval?: number }) {
  const [idx, setIdx] = useState(0);
  const [hover, setHover] = useState(false);
  const [stopped, setStopped] = useState(false);
  const n = slides.length;

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setStopped(true);
  }, []);

  useEffect(() => {
    if (stopped || hover) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), interval);
    return () => clearInterval(t);
  }, [stopped, hover, n, interval]);

  return (
    <div
      className="carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="회차 배너"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="carousel-frame">
        <div className="carousel-track" style={{ transform: `translateX(-${idx * 100}%)` }}>
          {slides.map((s, i) => (
            <div
              key={s.src}
              className="carousel-slide"
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              aria-hidden={i !== idx}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={s.alt} width={2000} height={670} loading={i === 0 ? "eager" : "lazy"} />
            </div>
          ))}
        </div>
        <button type="button" className="nav-btn prev" aria-label="이전 배너" onClick={() => setIdx((idx - 1 + n) % n)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M15 6l-6 6 6 6" /></svg>
        </button>
        <button type="button" className="nav-btn next" aria-label="다음 배너" onClick={() => setIdx((idx + 1) % n)}>
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
        </button>
      </div>
      <div className="dots">
        {slides.map((_, i) => (
          <button key={i} type="button" aria-label={`${i + 1}번째 배너 보기`} aria-current={i === idx} onClick={() => setIdx(i)} className="dot-btn">
            <span className={i === idx ? "dot on" : "dot"} />
          </button>
        ))}
        <button type="button" className="dot-btn play" aria-label={stopped ? "자동 넘김 다시 시작" : "자동 넘김 멈추기"} onClick={() => setStopped(!stopped)}>
          {stopped ? (
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z" /></svg>
          ) : (
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M9 6v12M15 6v12" /></svg>
          )}
        </button>
      </div>
    </div>
  );
}

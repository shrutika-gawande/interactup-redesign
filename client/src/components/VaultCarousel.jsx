import React, { useEffect, useState } from 'react';
import { NCB } from '../data/communityData';

export default function VaultCarousel({ renderFooter }) {
  const [cols, setCols] = useState(3);
  const [idx, setIdx] = useState(0);
  const [anim, setAnim] = useState(true);
  const [paused, setPaused] = useState(false);

  const count = NCB.length;
  const visibleItems = [...NCB, ...NCB.slice(0, cols)];

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      setCols(w <= 560 ? 1 : w <= 860 ? 2 : 3);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      setAnim(true);
      setIdx((prev) => (prev >= count ? 1 : prev + 1));
    }, 3000);

    return () => clearInterval(timer);
  }, [paused, count]);

  const handleTransitionEnd = () => {
    if (idx >= count) {
      setAnim(false);
      setIdx(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setAnim(true));
      });
    }
  };

  const step = (dir) => {
    if (dir > 0) {
      setAnim(true);
      setIdx((prev) => (prev >= count ? 1 : prev + 1));
    } else if (idx === 0) {
      setAnim(false);
      setIdx(count);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setAnim(true);
          setIdx(count - 1);
        });
      });
    } else {
      setAnim(true);
      setIdx((prev) => prev - 1);
    }
  };

  const jumpTo = (targetIdx) => {
    setAnim(true);
    setIdx(targetIdx);
  };

  const activeDot = idx % count;

  return (
    <div>
      <div
        className="vault-wrap"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div
          className={`vault-track ${anim ? 'anim' : ''}`}
          style={{
            transform: `translateX(calc(-1 * ${idx} * (100% + var(--vault-gap)) / var(--vault-cols)))`
          }}
          onTransitionEnd={handleTransitionEnd}
        >
          {visibleItems.map(([icon, title, desc, badge, detail], i) => {
            const origIdx = i % count;
            const num = String(origIdx + 1).padStart(2, '0');
            return (
              <div className="vault-card" key={`${title}-${i}`}>
                <div className="vault-wm">{num}</div>
                <div className="vault-top">
                  <span className="vault-ico">{icon}</span>
                  <span className="bub">{badge}</span>
                </div>
                <div className="vault-mid">
                  <h3>{title}</h3>
                  <p className="mu">{desc}</p>
                </div>
                <div className="vault-foot">
                  {renderFooter ? renderFooter(origIdx, detail) : <span className="mu sm">✦ {detail}</span>}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="vault-ctrl">
        <button className="btn o s" type="button" onClick={() => step(-1)} aria-label="Previous privilege">
          ←
        </button>
        <button className="btn o s" type="button" onClick={() => step(1)} aria-label="Next privilege">
          →
        </button>
        <div className="vault-dots" aria-label="Privilege slides">
          {NCB.map(([_, title], i) => (
            <button
              key={title}
              type="button"
              className={`vault-dot ${activeDot === i ? 'on' : ''}`}
              onClick={() => jumpTo(i)}
              aria-label={`Show ${title}`}
            />
          ))}
        </div>
        <span className="mu sm" style={{ marginLeft: 'auto' }}>
          {activeDot + 1} / {count} · Auto-slides every 3s
        </span>
      </div>
    </div>
  );
}

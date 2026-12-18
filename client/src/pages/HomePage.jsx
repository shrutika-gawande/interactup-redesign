import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import AnimatedCounter from '../components/AnimatedCounter';
import { useCollabModal } from '../components/Layout';
import {
  BENEFITS,
  CATEGORIES,
  FAQS,
  INITIATIVES,
  LIVE_PROJECTS,
  PROMISES,
  WA_DIRECT,
  WA_LINK
} from '../data/communityData';

export default function HomePage() {
  const [promiseIdx, setPromiseIdx] = useState(0);
  const [lpIdx, setLpIdx] = useState(0);
  const [cat, setCat] = useState('all');
  const [carIdx, setCarIdx] = useState(0);
  const [ecoPaused, setEcoPaused] = useState(false);
  const [ecoIdx, setEcoIdx] = useState(0);
  const [ecoAnim, setEcoAnim] = useState(true);
  const [ecoCols, setEcoCols] = useState(4);
  const openCollab = useCollabModal();

  const currentPromise = PROMISES[promiseIdx];
  const filteredInitiatives = INITIATIVES.filter((item) => cat === 'all' || item[1] === cat);
  const canStepEco = filteredInitiatives.length > ecoCols;
  const visibleInitiatives = canStepEco
    ? [...filteredInitiatives, ...filteredInitiatives.slice(0, ecoCols)]
    : filteredInitiatives;
  const currentBenefit = BENEFITS[carIdx];

  useEffect(() => {
    const updateCols = () => {
      const w = window.innerWidth;
      setEcoCols(w <= 560 ? 1 : w <= 900 ? 2 : 4);
    };
    updateCols();
    window.addEventListener('resize', updateCols);
    return () => window.removeEventListener('resize', updateCols);
  }, []);

  useEffect(() => {
    setEcoAnim(false);
    setEcoIdx(0);
    const id = requestAnimationFrame(() => setEcoAnim(true));
    return () => cancelAnimationFrame(id);
  }, [cat, ecoCols]);

  useEffect(() => {
    if (ecoPaused || !canStepEco) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const timer = setInterval(() => {
      setEcoAnim(true);
      setEcoIdx((prev) => (prev >= filteredInitiatives.length ? 1 : prev + 1));
    }, 2800);

    return () => clearInterval(timer);
  }, [ecoPaused, canStepEco, filteredInitiatives.length]);

  const handleEcoTransitionEnd = () => {
    if (ecoIdx >= filteredInitiatives.length) {
      setEcoAnim(false);
      setEcoIdx(0);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setEcoAnim(true));
      });
    }
  };

  const nudgeEco = (dir) => {
    if (!canStepEco) return;
    if (dir > 0) {
      setEcoAnim(true);
      setEcoIdx((prev) => (prev >= filteredInitiatives.length ? 1 : prev + 1));
    } else if (ecoIdx === 0) {
      setEcoAnim(false);
      setEcoIdx(filteredInitiatives.length);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setEcoAnim(true);
          setEcoIdx(filteredInitiatives.length - 1);
        });
      });
    } else {
      setEcoAnim(true);
      setEcoIdx((prev) => prev - 1);
    }
  };

  return (
    <>
      <div className="hero">
        <span className="bub">GLOBAL &amp; PAN-INDIA · 6,000+ MEMBERS · 45+ CAMPUSES</span>
        <br />
        <br />
        <h1>
          You don’t have to be great to start, <em>but you have to start to be great.</em>
        </h1>
        <p className="lead" style={{ marginTop: 18, fontSize: 18 }}>
          A 100% free public speaking and leadership community for students of every discipline, working professionals and founders: conquer stage fear, master debates, run live industry projects and connect worldwide.
        </p>
        <Link className="btn" to="/circles">
          Find your circle
        </Link>{' '}
        <a className="btn o" href={WA_LINK} target="_blank" rel="noreferrer">
          Join official WhatsApp
        </a>{' '}
        <a className="btn o" href="https://www.linkedin.com/company/interactup/" target="_blank" rel="noreferrer">
          Follow on LinkedIn
        </a>

        <div className="g sec" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))' }}>
          <div className="card">
            🎙️ <b>For Students</b>
            <br />
            <span className="mu sm">Free clubs &amp; debates</span>
          </div>
          <div className="card">
            🏛️ <b>For Colleges</b>
            <br />
            <span className="mu sm">Campus chapters</span>
          </div>
          <div className="card">
            💼 <b>Live Projects</b>
            <br />
            <span className="mu sm">Pan-India execution</span>
          </div>
        </div>
      </div>

      <div className="g st sec" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))' }}>
        {[
          [6000, 'Community members'],
          [45, 'Campus chapters'],
          [13, 'Ecosystems'],
          [400, 'Case outlines solved']
        ].map(([num, label]) => (
          <div className="card" key={label}>
            <AnimatedCounter target={num} />
            <span className="mu sm">{label}</span>
          </div>
        ))}
      </div>

      <div className="sec">
        <span className="kick">Our work promise</span>
        <h2>Development &amp; happiness</h2>
        <div className="chips">
          {PROMISES.map(([label], i) => (
            <button
              key={label}
              type="button"
              className={`ch ${promiseIdx === i ? 'on' : ''}`}
              onClick={() => setPromiseIdx(i)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="card">
          <h3>{currentPromise[1]}</h3>
          <p className="mu" style={{ marginTop: 8 }}>
            {currentPromise[2]}
          </p>
        </div>
      </div>

      <div className="sec">
        <span className="kick">Live projects &amp; real-world execution · 45+ cities</span>
        <h2>Hands-on projects beyond textbooks</h2>
        <p className="lead">
          Vetted pan-India cohorts of student leaders execute structured on-ground assignments. Choose a track to inspect scope, city reach and deliverables.
        </p>

        {(() => {
          const activeTrack = LIVE_PROJECTS[lpIdx];
          return (
            <div className="lp-shell">
              <div className="lp-rail" role="tablist" aria-label="Live project tracks">
                {LIVE_PROJECTS.map((track, i) => (
                  <button
                    key={track.title}
                    type="button"
                    role="tab"
                    aria-selected={lpIdx === i}
                    className={`lp-item ${lpIdx === i ? 'on' : ''}`}
                    onClick={() => setLpIdx(i)}
                  >
                    <span className="lp-num">{track.num}</span>
                    <span className="lp-ico">{track.icon}</span>
                    <span>
                      <b style={{ display: 'block', fontSize: 15.5 }}>{track.title}</b>
                      <span className="tg">{track.tag}</span>
                    </span>
                    <span className="lp-arrow">→</span>
                  </button>
                ))}
              </div>

              <div className="lp-spotlight" key={activeTrack.title}>
                <div className="lp-watermark">{activeTrack.num}</div>
                <div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span className="bub">{activeTrack.tag}</span>
                    <span className="mu sm">Track {activeTrack.num} of 06</span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
                    <span className="lp-ico" style={{ width: 52, height: 52, fontSize: 26 }}>
                      {activeTrack.icon}
                    </span>
                    <h3 style={{ fontSize: 28 }}>{activeTrack.title}</h3>
                  </div>
                  <p className="mu" style={{ marginTop: 12, fontSize: 15.5 }}>
                    {activeTrack.desc}
                  </p>
                </div>

                <div className="lp-meta">
                  <div className="lp-stat">
                    <span>Scope</span>
                    <b>{activeTrack.scope}</b>
                  </div>
                  <div className="lp-stat">
                    <span>Coverage</span>
                    <b>{activeTrack.coverage}</b>
                  </div>
                  <div className="lp-stat">
                    <span>Deliverable</span>
                    <b>{activeTrack.deliverable}</b>
                  </div>
                </div>

                <div>
                  <span className="mu sm" style={{ display: 'block', marginBottom: 8, fontWeight: 600 }}>
                    Active execution hubs
                  </span>
                  <div className="lp-cities">
                    {activeTrack.cities.map((city) => (
                      <span className="lp-city" key={city}>
                        📍 {city}
                      </span>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', paddingTop: 4 }}>
                  <button className="btn" type="button" onClick={openCollab}>
                    Explore live project collaborations →
                  </button>
                  <Link className="btn o" to="/committee">
                    Meet National Committees
                  </Link>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      <div className="sec" id="ini">
        <span className="kick">13+ specialised ecosystems</span>
        <h2>Everything under one roof</h2>
        <div className="chips">
          {Object.entries(CATEGORIES).map(([k, label]) => (
            <button
              key={k}
              type="button"
              className={`ch ${cat === k ? 'on' : ''}`}
              onClick={() => setCat(k)}
            >
              {label}
            </button>
          ))}
        </div>
        <div
          className="eco-wrap"
          onMouseEnter={() => setEcoPaused(true)}
          onMouseLeave={() => setEcoPaused(false)}
          onTouchStart={() => setEcoPaused(true)}
          onTouchEnd={() => setEcoPaused(false)}
          onFocus={() => setEcoPaused(true)}
          onBlur={() => setEcoPaused(false)}
        >
          <div
            className={`eco-track ${ecoAnim ? 'anim' : ''}`}
            style={{
              transform: `translateX(calc(-1 * ${ecoIdx} * (100% + var(--eco-gap)) / var(--eco-cols)))`
            }}
            onTransitionEnd={handleEcoTransitionEnd}
          >
            {visibleInitiatives.map(([name, , tag, desc, img], idx) => (
              <div className="card hv eco-card" key={`${name}-${idx}`}>
                <img className="eco-img" src={img} alt={name} loading="lazy" />
                <div className="eco-body">
                  <span className="tg">{tag}</span>
                  <h3 style={{ margin: '6px 0' }}>{name}</h3>
                  <p className="mu sm">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        {canStepEco && (
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginTop: 4 }}>
            <button className="btn o s" type="button" onClick={() => nudgeEco(-1)} aria-label="Previous ecosystem">
              ←
            </button>
            <button className="btn o s" type="button" onClick={() => nudgeEco(1)} aria-label="Next ecosystem">
              →
            </button>
            <span className="mu sm">
              {(ecoIdx % filteredInitiatives.length) + 1} / {filteredInitiatives.length} · Auto-swipes every 2.8s
            </span>
          </div>
        )}
      </div>

      <div className="sec">
        <div
          className="card"
          style={{
            background: 'linear-gradient(135deg,color-mix(in srgb,var(--ac) 18%,var(--sf)),var(--sf))'
          }}
        >
          <span className="kick">College &amp; university partnerships</span>
          <h2>Launch an official InteractUp chapter on your campus</h2>
          <p className="lead">
            Partner with our National Committees for verified campus visibility, student-support R&amp;D, live projects, curated internships and international delegations.
          </p>
          <button className="btn" type="button" onClick={openCollab}>
            Open a college collab
          </button>{' '}
          <button className="btn o" type="button" onClick={openCollab}>
            Brand &amp; audit partnerships
          </button>
        </div>
      </div>

      <div className="sec">
        <h2>Benefits you cannot ignore</h2>
        <div className="card">
          <span className="tg">
            {carIdx + 1} / {BENEFITS.length} · {currentBenefit[0]}
          </span>
          <h3 style={{ margin: '6px 0' }}>{currentBenefit[1]}</h3>
          <p className="mu">{currentBenefit[2]}</p>
        </div>
        <div style={{ marginTop: 12 }}>
          <button
            className="btn o s"
            type="button"
            onClick={() => setCarIdx((prev) => (prev - 1 + BENEFITS.length) % BENEFITS.length)}
          >
            ← Prev
          </button>{' '}
          <button
            className="btn o s"
            type="button"
            onClick={() => setCarIdx((prev) => (prev + 1) % BENEFITS.length)}
          >
            Next →
          </button>{' '}
          <a className="btn s" href={WA_DIRECT} target="_blank" rel="noreferrer">
            Request partner chapter details
          </a>
        </div>
      </div>

      <div className="sec">
        <span className="kick">Public speaking guide &amp; FAQ</span>
        <h2>Learn &amp; practise public speaking globally</h2>
        {FAQS.map(([q, a]) => (
          <details key={q}>
            <summary>{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>

      <div className="sec">
        <div className="card" style={{ textAlign: 'center' }}>
          <h2>Don’t just watch. Jump in!</h2>
          <p className="lead" style={{ margin: 'auto auto 16px' }}>
            Official updates, project announcements and campus highlights.
          </p>
          <a className="btn" href={WA_LINK} target="_blank" rel="noreferrer">
            Join community
          </a>{' '}
          <a className="btn o" href="https://www.instagram.com/interactup/" target="_blank" rel="noreferrer">
            Instagram
          </a>
        </div>
      </div>
    </>
  );
}

import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { GALLERY_FILTERS, GALLERY_ITEMS } from '../data/communityData';

function readStoredIds(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function GalleryPage() {
  const { showToast } = useApp();
  const [filterIdx, setFilterIdx] = useState(0);
  const [query, setQuery] = useState('');
  const [savedOnly, setSavedOnly] = useState(false);
  const [likedIds, setLikedIds] = useState(() => readStoredIds('iu-gal-likes'));
  const [savedIds, setSavedIds] = useState(() => readStoredIds('iu-gal-saved'));
  const [activeId, setActiveId] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    try {
      localStorage.setItem('iu-gal-likes', JSON.stringify(likedIds));
    } catch {
      // ignore
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('iu-gal-saved', JSON.stringify(savedIds));
    } catch {
      // ignore
    }
  }, [savedIds]);

  const activeCategory = GALLERY_FILTERS[filterIdx];
  const filtered = GALLERY_ITEMS.filter((item) => {
    const matchCat = filterIdx === 0 || item.cat === activeCategory;
    const q = query.trim().toLowerCase();
    const matchQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.highlight.toLowerCase().includes(q);
    const matchSaved = !savedOnly || savedIds.includes(item.id);
    return matchCat && matchQuery && matchSaved;
  });

  const activePos = filtered.findIndex((i) => i.id === activeId);
  const activeItem = activePos >= 0 ? filtered[activePos] : null;

  useEffect(() => {
    if (!activeItem || !playing) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          setPlaying(false);
          return 100;
        }
        return prev + 2;
      });
    }, 120);
    return () => clearInterval(timer);
  }, [activeItem, playing]);

  useEffect(() => {
    if (!activeItem) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setActiveId(null);
        setPlaying(false);
      } else if (e.key === 'ArrowRight') {
        const next = filtered[(activePos + 1) % filtered.length];
        if (next) {
          setActiveId(next.id);
          setProgress(0);
          setPlaying(true);
        }
      } else if (e.key === 'ArrowLeft') {
        const prev = filtered[(activePos - 1 + filtered.length) % filtered.length];
        if (prev) {
          setActiveId(prev.id);
          setProgress(0);
          setPlaying(true);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeItem, activePos, filtered]);

  const toggleLike = (id, e) => {
    e?.stopPropagation();
    setLikedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSave = (id, e) => {
    e?.stopPropagation();
    const adding = !savedIds.includes(id);
    setSavedIds((prev) => (adding ? [...prev, id] : prev.filter((x) => x !== id)));
    showToast(adding ? 'Saved to your highlights!' : 'Removed from saved.');
  };

  const openMoment = (id) => {
    setActiveId(id);
    setProgress(0);
    setPlaying(true);
  };

  const stepMoment = (dir) => {
    if (!filtered.length) return;
    const nextIdx = (activePos + dir + filtered.length) % filtered.length;
    setActiveId(filtered[nextIdx].id);
    setProgress(0);
    setPlaying(true);
  };

  return (
    <>
      <span className="kick">Community live archive</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>The live experience gallery</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Masterclasses, mock presses, debate battles and offline chapters. Search, clap, bookmark moments or launch the interactive highlight player.
      </p>

      <div className="chips">
        {GALLERY_FILTERS.map((label, i) => {
          const count = i === 0 ? GALLERY_ITEMS.length : GALLERY_ITEMS.filter((x) => x.cat === label).length;
          return (
            <button
              key={label}
              type="button"
              className={`ch ${filterIdx === i ? 'on' : ''}`}
              onClick={() => setFilterIdx(i)}
            >
              {label} ({count})
            </button>
          );
        })}
      </div>

      <div className="gal-bar">
        <input
          className="gal-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search city, topic, or title…"
          aria-label="Search gallery"
        />
        <button
          type="button"
          className={`ch ${savedOnly ? 'on' : ''}`}
          onClick={() => setSavedOnly((prev) => !prev)}
        >
          🔖 Saved ({savedIds.length})
        </button>
        <button
          type="button"
          className="btn o s"
          onClick={() => filtered.length && openMoment(filtered[0].id)}
          disabled={!filtered.length}
        >
          ▶ Play slideshow
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="card">
          <h3>No matching moments</h3>
          <p className="mu sm" style={{ marginTop: 6 }}>
            Try clearing your search or switching back to All Archive.
          </p>
        </div>
      ) : (
        <div className="gal-grid">
          {filtered.map((item) => {
            const isLiked = likedIds.includes(item.id);
            const isSaved = savedIds.includes(item.id);
            return (
              <article className="gal-card" key={item.id}>
                <div className="gal-media" onClick={() => openMoment(item.id)}>
                  <img src={item.img} alt={item.title} loading="lazy" />
                  <div className="gal-overlay">
                    <span className="gal-pill">
                      {item.icon} {item.duration}
                    </span>
                    <span className="gal-play">▶ Preview</span>
                  </div>
                </div>
                <div className="gal-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                    <span className="tg">{item.cat}</span>
                    <span className="mu sm">
                      {item.city} · {item.date}
                    </span>
                  </div>
                  <h3 style={{ cursor: 'pointer' }} onClick={() => openMoment(item.id)}>
                    {item.title}
                  </h3>
                  <p className="mu sm">{item.highlight}</p>
                  <div className="gal-foot">
                    <button
                      type="button"
                      className={`gal-act ${isLiked ? 'on' : ''}`}
                      onClick={(e) => toggleLike(item.id, e)}
                    >
                      👏 {item.likes + (isLiked ? 1 : 0)}
                    </button>
                    <button
                      type="button"
                      className={`gal-act ${isSaved ? 'on' : ''}`}
                      onClick={(e) => toggleSave(item.id, e)}
                    >
                      {isSaved ? '🔖 Saved' : '🔖 Save'}
                    </button>
                    <span className="mu sm" style={{ marginLeft: 'auto' }}>
                      {item.attendees}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {activeItem && (
        <div
          id="md"
          className="on"
          onClick={(e) => {
            if (e.target.id === 'md') {
              setActiveId(null);
              setPlaying(false);
            }
          }}
        >
          <div id="mb" style={{ maxWidth: 640 }}>
            <button
              className="x"
              type="button"
              onClick={() => {
                setActiveId(null);
                setPlaying(false);
              }}
              aria-label="Close"
            >
              ×
            </button>
            <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid var(--bd)' }}>
              <img
                src={activeItem.img}
                alt={activeItem.title}
                style={{ width: '100%', height: 230, objectFit: 'cover', display: 'block' }}
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, gap: 8, flexWrap: 'wrap' }}>
              <span className="bub">
                {activeItem.icon} {activeItem.cat} · {activeItem.duration}
              </span>
              <span className="mu sm">
                📍 {activeItem.city} · {activeItem.date} · {activeItem.attendees}
              </span>
            </div>

            <h3 style={{ marginTop: 10, fontSize: 24 }}>{activeItem.title}</h3>
            <p className="mu sm" style={{ marginTop: 6 }}>
              {activeItem.highlight}
            </p>

            <div className="card" style={{ marginTop: 14, padding: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <button
                  type="button"
                  className="btn s"
                  onClick={() => {
                    if (progress >= 100) setProgress(0);
                    setPlaying((p) => !p);
                  }}
                >
                  {playing ? '⏸ Pause clip' : '▶ Play highlight'}
                </button>
                <span className="mu sm">
                  {activePos + 1} / {filtered.length} · Use ← / → keys
                </span>
              </div>
              <div className="gal-prog">
                <i style={{ width: `${progress}%` }} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                {activeItem.takeaways.map((note, idx) => (
                  <button
                    key={note}
                    type="button"
                    className="ch"
                    style={{ textAlign: 'left', borderRadius: 10, fontSize: 13 }}
                    onClick={() => {
                      setProgress((idx + 1) * 30);
                      setPlaying(true);
                    }}
                  >
                    {note}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
              <button
                type="button"
                className={`gal-act ${likedIds.includes(activeItem.id) ? 'on' : ''}`}
                onClick={() => toggleLike(activeItem.id)}
              >
                👏 Clap ({activeItem.likes + (likedIds.includes(activeItem.id) ? 1 : 0)})
              </button>
              <button
                type="button"
                className={`gal-act ${savedIds.includes(activeItem.id) ? 'on' : ''}`}
                onClick={() => toggleSave(activeItem.id)}
              >
                {savedIds.includes(activeItem.id) ? '🔖 Saved' : '🔖 Bookmark'}
              </button>
              <button
                type="button"
                className="gal-act"
                onClick={() => showToast('Moment link copied to share!')}
              >
                🔗 Share
              </button>
              <span className="sp" />
              <button type="button" className="btn o s" onClick={() => stepMoment(-1)}>
                ← Prev
              </button>
              <button type="button" className="btn o s" onClick={() => stepMoment(1)}>
                Next →
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

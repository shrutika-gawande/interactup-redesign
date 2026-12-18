import React, { useEffect, useState } from 'react';
import { apiFetch } from '../api/client';
import { useApp } from '../context/AppContext';
import VaultCarousel from '../components/VaultCarousel';

const TENURES = ['2025–26', '2024–25', '2023–24'];

const PORTRAIT_MAP = {
  'aarav sharma': '/images/committee/aarav.jpg',
  'diya menon': '/images/committee/diya.jpg',
  'rohan iyer': '/images/committee/rohan.jpg',
  'sana khan': '/images/committee/sana.jpg',
  'kabir rao': '/images/committee/kabir.jpg',
  'meera nair': '/images/committee/meera.jpg'
};

const PORTRAIT_FALLBACKS = Object.values(PORTRAIT_MAP);

function getPortrait(name, idx) {
  const key = String(name || '').trim().toLowerCase();
  return PORTRAIT_MAP[key] || PORTRAIT_FALLBACKS[idx % PORTRAIT_FALLBACKS.length];
}

export default function CommitteePage() {
  const [tenure, setTenure] = useState('2025–26');
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const { openModal, closeModal } = useApp();

  useEffect(() => {
    setLoading(true);
    apiFetch(`/api/community/committee?tenure=${encodeURIComponent(tenure)}`)
      .then((data) => setMembers(data.members || []))
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  }, [tenure]);

  const openVolunteerModal = () => {
    openModal(
      <>
        <h3>🤝 Confirm volunteering inquiry</h3>
        <p className="mu sm" style={{ margin: '8px 0 14px' }}>
          Proceed to WhatsApp (+91 83838 48516) to apply for NGO volunteering and the National Core Committee?
        </p>
        <a
          className="btn"
          href="https://wa.me/918383848516?text=I%20want%20to%20volunteer%20for%20the%20NGO%2C%20please%20let%20me%20know%20if%20there%20is%20any%20space%20and%20the%20Round%201%20selection%20process."
          target="_blank"
          rel="noreferrer"
        >
          Yes, proceed →
        </a>{' '}
        <button className="btn o" type="button" onClick={closeModal}>
          Cancel
        </button>
      </>
    );
  };

  return (
    <>
      <span className="kick">Leadership &amp; governance</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>National Core Committee</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Recognising the student and alumni leaders who steered InteractUp across tenures. Hover a card to flip it.
      </p>
      <div className="chips">
        {TENURES.map((t) => (
          <button
            key={t}
            type="button"
            className={`ch ${tenure === t ? 'on' : ''}`}
            onClick={() => setTenure(t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="g">
        {loading ? (
          <p className="mu">Loading tenure roster…</p>
        ) : members.length ? (
          members.map((m, idx) => (
            <div className="fl" key={m._id}>
              <div>
                <div className="f">
                  <img src={getPortrait(m.name, idx)} alt={m.name} loading="lazy" />
                  <span className="fl-pill">{m.tenure}</span>
                  <div className="fl-cap">
                    <h3>{m.name}</h3>
                    <span className="fl-role">{m.role}</span>
                  </div>
                </div>
                <div className="bk">
                  <div>
                    <span className="fl-pill" style={{ position: 'static', display: 'inline-block', marginBottom: 12 }}>
                      {m.tenure} Tenure
                    </span>
                    <h3 style={{ fontSize: 22 }}>{m.name}</h3>
                    <p style={{ opacity: 0.85, fontSize: 14, marginTop: 4 }}>{m.role}</p>
                    <p style={{ marginTop: 14, fontSize: 14.5, lineHeight: 1.55 }}>
                      <b>{m.tag}</b> — {m.name} steered key initiatives as {m.role} during the {m.tenure} tenure.
                    </p>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, opacity: 0.9, borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: 12 }}>
                    <span>🌟 {m.appreciationPoints ?? 0} appreciation pts</span>
                    <span>InteractUp Core</span>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="mu">Tenure roster under curation.</p>
        )}
      </div>

      <div className="sec">
        <span className="kick">Career vault &amp; annual community endowment</span>
        <h2>Benefits of National Core Committee members</h2>
        <p className="lead">For members volunteering with the NGO.</p>
        <VaultCarousel />
        <br />
        <button className="btn" type="button" onClick={openVolunteerModal}>
          🤝 Want to volunteer &amp; join the committee →
        </button>
      </div>
    </>
  );
}

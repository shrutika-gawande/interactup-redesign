import React from 'react';
import AnimatedCounter from '../components/AnimatedCounter';
import { useCollabModal } from '../components/Layout';

export default function ImpactPage() {
  const openCollab = useCollabModal();

  return (
    <>
      <span className="kick">Institutional impact &amp; brand report</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>National impact &amp; brand legacy</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        A pan-India ecosystem across 6,000+ members and 45+ campuses: audited execution, leadership and industry collaboration.
      </p>
      <div className="g st">
        {[
          [6000, 'Members pan-India'],
          [45, 'Campus chapters'],
          [400, 'Case outlines solved'],
          [300, 'Students beat stage fear']
        ].map(([num, label]) => (
          <div className="card" key={label}>
            <AnimatedCounter target={num} />
            <span className="mu sm">{label}</span>
          </div>
        ))}
      </div>
      <div className="sec g">
        {[
          ['Live Projects', 'Field audits, research and campus drives'],
          ['National', 'Competitions and case leagues'],
          ['Internships', 'Freelancing pathways'],
          ['Global Meets', 'Monthly international meets'],
          ['Startup Lab', 'Pitching and idea testing'],
          ['AI & Career', 'AI updates and career readiness']
        ].map(([title, desc]) => (
          <div className="card" key={title}>
            <h3>{title}</h3>
            <p className="mu sm">{desc}</p>
          </div>
        ))}
      </div>
      <div className="sec">
        <button className="btn" type="button" onClick={openCollab}>
          Collaborate with InteractUp
        </button>
      </div>
    </>
  );
}

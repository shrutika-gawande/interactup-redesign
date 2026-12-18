import React from 'react';

export default function StartupPage() {
  return (
    <>
      <span className="kick">Builders launchpad</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>Startup launchpad</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Turn theories into execution. Co-create early products and track launch checklists.
      </p>
      <div className="g2">
        <div className="card">
          <h3>Startup check-in guidelines</h3>
          <p className="mu sm" style={{ margin: '8px 0' }}>
            Weekly peer check-ins for early feedback, launch roadblocks and MVPs. Peer ownership, no card-swapping.
          </p>
          <p>
            🧪 <b>MVP testing</b> – launch a simple mockup to the community.
          </p>
          <p>
            🤝 <b>Co-founder matchmaking</b> – across engineering, medicine, law, design and business.
          </p>
          <p>
            🎤 <b>Venture pitching</b> – weekend showcases.
          </p>
        </div>
        <div className="card">
          <h3>Co-founder matching portal</h3>
          <p className="mu sm" style={{ margin: '8px 0' }}>
            Submit your idea outline and the skills you are seeking.
          </p>
          <a className="btn" href="https://forms.gle/HYiU5XBBmQqhFTzx6" target="_blank" rel="noreferrer">
            Submit pitch deck
          </a>
        </div>
      </div>
    </>
  );
}

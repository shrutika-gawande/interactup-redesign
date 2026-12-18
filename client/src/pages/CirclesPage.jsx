import React, { useState } from 'react';
import { INITIATIVES, QUIZ_MAPPINGS, QUIZ_QUESTIONS, WA_LINK } from '../data/communityData';

export default function CirclesPage() {
  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState([]);

  const handlePick = (optionIdx) => {
    setPicks((prev) => [...prev, QUIZ_MAPPINGS[step][optionIdx]]);
    setStep((prev) => prev + 1);
  };

  const resetQuiz = () => {
    setStep(0);
    setPicks([]);
  };

  const recommended = [...new Set(picks.flat())].slice(0, 4);

  return (
    <>
      <span className="kick">Circle matches</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>Find your perfect circle</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Three quick questions to find the initiatives that fit your goals.
      </p>
      <div className="card" style={{ maxWidth: 640 }}>
        <div className="bar">
          <i style={{ width: `${(step / 3) * 100}%` }} />
        </div>
        {step >= 3 ? (
          <div>
            <h3>Your curated matches</h3>
            <br />
            {recommended.map((name) => {
              const info = INITIATIVES.find((item) => item[0] === name) || [];
              return (
                <div className="card" style={{ marginBottom: 10 }} key={name}>
                  <b>{name}</b>
                  <p className="mu sm">{info[3] || ''}</p>
                </div>
              );
            })}
            <h3 style={{ margin: '16px 0 6px' }}>Active peers matching your profile</h3>
            <p className="mu sm">Sample profiles: Ishita (Pune), Arjun (Delhi), Fatima (Bengaluru)</p>
            <br />
            <a className="btn" href={WA_LINK} target="_blank" rel="noreferrer">
              Connect on WhatsApp
            </a>{' '}
            <button className="btn o" type="button" onClick={resetQuiz}>
              Restart quiz
            </button>
          </div>
        ) : (
          <div>
            <h3>
              {step + 1}. {QUIZ_QUESTIONS[step][0]}
            </h3>
            <br />
            {QUIZ_QUESTIONS[step][1].map((opt, idx) => (
              <button
                key={opt}
                type="button"
                className="ch"
                style={{ display: 'block', width: '100%', textAlign: 'left', margin: '6px 0', padding: 12 }}
                onClick={() => handlePick(idx)}
              >
                {opt}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import { BOOTH_MODES, WA_LINK } from '../data/communityData';

const FILLER_RE = /\b(um+|uh+|like|you know|basically|literally|actually)\b/gi;

function readHistory() {
  try {
    const raw = localStorage.getItem('iu-booth-history');
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function BoothPage() {
  const { showToast } = useApp();
  const [modeIdx, setModeIdx] = useState(0);
  const mode = BOOTH_MODES[modeIdx];

  const [topic, setTopic] = useState(mode.topics[0]);
  const [customOpen, setCustomOpen] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [timeLeft, setTimeLeft] = useState(mode.seconds);
  const [running, setRunning] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Microphone ready — or type / load a sample speech');
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState(readHistory);

  // Calming breath warmup state
  const [breathing, setBreathing] = useState(false);
  const [breathPhase, setBreathPhase] = useState('inhale');
  const [breathSecs, setBreathSecs] = useState(10);

  const canvasRef = useRef(null);
  const timerRef = useRef(null);
  const rafRef = useRef(null);
  const streamRef = useRef(null);
  const analyserRef = useRef(null);
  const dataArrayRef = useRef(null);
  const recRef = useRef(null);
  const runningRef = useRef(false);
  const timeLeftRef = useRef(mode.seconds);
  const durationRef = useRef(mode.seconds);
  const topicRef = useRef(topic);
  const transcriptRef = useRef('');

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    topicRef.current = topic;
  }, [topic]);

  const cleanupAudio = () => {
    runningRef.current = false;
    clearInterval(timerRef.current);
    cancelAnimationFrame(rafRef.current);
    try {
      recRef.current?.stop();
    } catch {
      // ignore
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    analyserRef.current = null;
  };

  useEffect(() => cleanupAudio, []);

  // Breath exercise timer
  useEffect(() => {
    if (!breathing) return;
    let t = 10;
    setBreathSecs(10);
    setBreathPhase('inhale');
    const id = setInterval(() => {
      t -= 1;
      setBreathSecs(t);
      if (t > 6) setBreathPhase('inhale');
      else if (t > 4) setBreathPhase('hold');
      else setBreathPhase('exhale');
      if (t <= 0) {
        clearInterval(id);
        setBreathing(false);
        showToast('Breath reset complete. You are ready!');
      }
    }, 1000);
    return () => clearInterval(id);
  }, [breathing, showToast]);

  const switchMode = (nextIdx) => {
    if (running) return;
    const nextMode = BOOTH_MODES[nextIdx];
    setModeIdx(nextIdx);
    setTopic(nextMode.topics[0]);
    setTimeLeft(nextMode.seconds);
    timeLeftRef.current = nextMode.seconds;
    durationRef.current = nextMode.seconds;
    setResults(null);
    setCustomOpen(false);
  };

  const spinTopic = () => {
    const pool = mode.topics.filter((t) => t !== topic);
    const pick = (pool.length ? pool : mode.topics)[Math.floor(Math.random() * (pool.length || mode.topics.length))];
    setTopic(pick);
    setCustomOpen(false);
  };

  const drawWave = () => {
    if (!runningRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    canvas.width = canvas.clientWidth;
    canvas.height = 80;
    const ctx = canvas.getContext('2d');
    const analyser = analyserRef.current;
    const dataArr = dataArrayRef.current;
    if (analyser && dataArr) {
      analyser.getByteFrequencyData(dataArr);
    }
    const barW = canvas.width / 48;
    ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--ac') || '#d9480f';
    for (let i = 0; i < 48; i += 1) {
      const val = analyser && dataArr ? dataArr[i] / 255 : 0.16 + 0.2 * Math.abs(Math.sin(Date.now() / 240 + i));
      const h = Math.max(4, val * 70);
      ctx.fillRect(i * barW + 2, 40 - h / 2, barW - 4, h);
    }
    rafRef.current = requestAnimationFrame(drawWave);
  };

  const finishChallenge = () => {
    cleanupAudio();
    setRunning(false);
    setStatus('Analysis complete.');

    const totalSec = durationRef.current;
    const used = Math.max(1, totalSec - timeLeftRef.current);
    const text = transcriptRef.current.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const wpm = Math.round(words / (used / 60));
    const fillers = (text.match(FILLER_RE) || []).length;
    const topicKeys = topicRef.current.toLowerCase().match(/[a-z]{5,}/g) || [];
    const hits = topicKeys.filter((k) => text.toLowerCase().includes(k.slice(0, 5))).length;

    const fluency = words ? Math.max(0, Math.min(100, Math.round(100 - fillers * 7 - Math.abs(wpm - 140) * 0.25))) : 0;
    const relevance = words ? Math.min(100, 45 + hits * 20 + Math.floor(Math.min(words, 40) / 2)) : 0;
    const avg = Math.round((fluency + relevance) / 2);
    const grade = !words ? '–' : avg >= 90 ? 'S' : avg >= 78 ? 'A' : avg >= 60 ? 'B' : 'C';

    let advice = 'Crisp delivery! Push yourself with a tougher Debate Rebuttal next.';
    if (!words) advice = 'No words captured. Speak into your mic or load/type a speech to test.';
    else if (wpm < 110) advice = 'Pick up the pace slightly — aim for 130–150 words a minute.';
    else if (wpm > 170) advice = 'You are racing — pause for half a beat between key points.';
    else if (fillers > 2) advice = 'Strong pace! Replace filler words with a confident silent pause.';

    const outcome = { fluency, relevance, wpm, fillers, grade, advice, text, mode: mode.label, topic: topicRef.current };
    setResults(outcome);

    if (words > 0) {
      const nextHist = [{ topic: topicRef.current, mode: mode.label, fluency, wpm, grade }, ...history].slice(0, 4);
      setHistory(nextHist);
      try {
        localStorage.setItem('iu-booth-history', JSON.stringify(nextHist));
      } catch {
        // ignore
      }
    }
  };

  const startChallenge = async () => {
    const activeTopic = customOpen && customTopic.trim() ? customTopic.trim() : topic;
    topicRef.current = activeTopic;
    setTopic(activeTopic);
    setCustomOpen(false);
    setTranscript('');
    transcriptRef.current = '';
    setResults(null);
    setBreathing(false);

    durationRef.current = mode.seconds;
    timeLeftRef.current = mode.seconds;
    setTimeLeft(mode.seconds);
    setRunning(true);
    runningRef.current = true;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const audioCtx = new AudioCtx();
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 128;
      audioCtx.createMediaStreamSource(stream).connect(analyser);
      analyserRef.current = analyser;
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
      setStatus('Mic live. Speak now!');

      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        const rec = new SR();
        rec.continuous = true;
        rec.interimResults = true;
        rec.onresult = (e) => {
          let s = '';
          for (const r of e.results) s += `${r[0].transcript} `;
          setTranscript(s.trim());
        };
        rec.onerror = () => {};
        rec.start();
        recRef.current = rec;
      }
    } catch {
      setStatus('Mic unavailable — type or load a sample speech below.');
    }

    drawWave();
    timerRef.current = setInterval(() => {
      timeLeftRef.current -= 1;
      setTimeLeft(timeLeftRef.current);
      if (timeLeftRef.current <= 0) {
        finishChallenge();
      }
    }, 1000);
  };

  // Live telemetry calculations while typing/speaking
  const liveTrimmed = transcript.trim();
  const liveWords = liveTrimmed ? liveTrimmed.split(/\s+/).length : 0;
  const elapsed = Math.max(1, mode.seconds - timeLeft);
  const liveWpm = running ? Math.round(liveWords / (elapsed / 60)) : results ? results.wpm : 0;
  const liveFillers = (liveTrimmed.match(FILLER_RE) || []).length;

  // Countdown SVG ring math
  const radius = 56;
  const circ = 2 * Math.PI * radius;
  const ringOffset = circ * (1 - timeLeft / mode.seconds);

  const copyScorecard = async () => {
    if (!results) return;
    const summary = `🎙️ InteractUp Speaker Booth (${results.mode})\nTopic: ${results.topic}\nGrade: ${results.grade} | Fluency: ${results.fluency}/100 | Relevance: ${results.relevance}/100 | Pace: ${results.wpm} WPM | Fillers: ${results.fillers}`;
    try {
      await navigator.clipboard.writeText(summary);
      showToast('Scorecard copied!');
    } catch {
      showToast('Copy blocked here.');
    }
  };

  const renderHighlightedSpeech = (text) => {
    if (!text) return null;
    const parts = text.split(/(\b(?:um+|uh+|like|you know|basically|literally|actually)\b)/gi);
    return parts.map((part, i) =>
      i % 2 === 1 ? (
        <span className="filler-hl" key={i}>
          {part}
        </span>
      ) : (
        <React.Fragment key={i}>{part}</React.Fragment>
      )
    );
  };

  return (
    <>
      <span className="kick">Stage anxiety annihilator</span>
      <h1 style={{ fontSize: 'clamp(30px,5vw,52px)' }}>The interactive speaker booth</h1>
      <p className="lead" style={{ marginTop: 12 }}>
        Pick a speaking mode, calm your nerves with a 10s breath reset, spin a topic and get real-time pace, filler-word and fluency diagnostics.
      </p>

      <div className="chips">
        {BOOTH_MODES.map((m, i) => (
          <button
            key={m.id}
            type="button"
            className={`ch ${modeIdx === i ? 'on' : ''}`}
            disabled={running}
            onClick={() => switchMode(i)}
          >
            {m.label} ({m.seconds}s)
          </button>
        ))}
      </div>

      <div className="booth-grid">
        <div className="booth-stage">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="bub">{mode.label} · {mode.seconds}s</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="btn o s" type="button" disabled={running} onClick={spinTopic}>
                🎲 Spin topic
              </button>
              <button className="btn o s" type="button" disabled={running} onClick={() => setCustomOpen((v) => !v)}>
                ✏️ Custom
              </button>
            </div>
          </div>

          {customOpen ? (
            <div style={{ marginTop: 12 }}>
              <input
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                placeholder="Type your own interview or debate prompt…"
              />
            </div>
          ) : (
            <h3 style={{ margin: '14px 0 4px', fontSize: 23 }}>{topic}</h3>
          )}
          <p className="mu sm">{mode.hint}</p>

          <div className="booth-ring-wrap">
            <svg className="booth-ring" viewBox="0 0 132 132">
              <circle className="bg" cx="66" cy="66" r={radius} />
              <circle
                className={`fg ${running && timeLeft <= 10 ? 'warn' : ''}`}
                cx="66"
                cy="66"
                r={radius}
                strokeDasharray={circ}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div className="clk" style={{ fontSize: 40 }}>{timeLeft}</div>
          </div>

          <canvas id="wf" ref={canvasRef} />

          <div className="booth-telemetry">
            <div className="booth-pill">
              <span>Words</span>
              <b>{liveWords}</b>
            </div>
            <div className="booth-pill">
              <span>Live WPM</span>
              <b>{liveWpm}</b>
            </div>
            <div className="booth-pill">
              <span>Fillers</span>
              <b>{liveFillers}</b>
            </div>
          </div>

          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder="Speak into your mic for live transcription, type your response, or load a sample speech…"
          />

          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
            {!running ? (
              <button className="btn" type="button" onClick={startChallenge}>
                {results ? '🔄 Try again' : `🎙️ Start ${mode.seconds}s challenge`}
              </button>
            ) : (
              <button className="btn" type="button" onClick={finishChallenge}>
                ⏹ Finish &amp; score
              </button>
            )}
            <button
              className="btn o s"
              type="button"
              onClick={() => {
                setTranscript(mode.sample);
                showToast('Sample speech loaded — click Finish or Start to score!');
              }}
            >
              ✨ Load sample speech
            </button>
            {!running && liveWords > 0 && !results && (
              <button className="btn o s" type="button" onClick={finishChallenge}>
                📊 Score text now
              </button>
            )}
          </div>
          <p className="mu sm" style={{ marginTop: 10 }}>{status}</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="card" style={{ textAlign: 'center' }}>
            <span className="kick">Nerve reset</span>
            <h3 style={{ marginTop: 4 }}>10s calming breath</h3>
            <p className="mu sm" style={{ marginTop: 4 }}>
              Lower heart rate before stepping up to speak.
            </p>
            <div className={`breath-orb ${breathing ? breathPhase : ''}`}>
              {breathing ? `${breathPhase.toUpperCase()} · ${breathSecs}s` : 'READY'}
            </div>
            <button
              className="btn o s"
              type="button"
              onClick={() => setBreathing((b) => !b)}
            >
              {breathing ? 'Stop warmup' : '🌬️ Start 10s breath reset'}
            </button>
          </div>

          {results ? (
            <div className="card">
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="grade-badge">{results.grade}</div>
                <div>
                  <span className="tg">Confidence scorecard</span>
                  <h3>{results.grade === 'S' || results.grade === 'A' ? 'Stage-ready delivery!' : 'Good momentum!'}</h3>
                </div>
              </div>

              <div style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Fluency</span>
                  <b>{results.fluency}%</b>
                </div>
                <div className="bar"><i style={{ width: `${results.fluency}%` }} /></div>

                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                  <span>Topic Relevance</span>
                  <b>{results.relevance}%</b>
                </div>
                <div className="bar"><i style={{ width: `${results.relevance}%` }} /></div>
              </div>

              <p className="mu sm" style={{ marginTop: 10 }}>
                <b>Pace:</b> {results.wpm} WPM · <b>Fillers:</b> {results.fillers}
              </p>
              <p className="sm" style={{ marginTop: 8 }}>{results.advice}</p>

              {results.text && (
                <div className="card" style={{ marginTop: 12, padding: 12, fontSize: 13.5, background: 'var(--bg)' }}>
                  <span className="mu sm" style={{ display: 'block', marginBottom: 4, fontWeight: 700 }}>
                    Transcript filler check
                  </span>
                  {renderHighlightedSpeech(results.text)}
                </div>
              )}

              <div style={{ display: 'flex', gap: 8, marginTop: 14, flexWrap: 'wrap' }}>
                <button className="btn o s" type="button" onClick={copyScorecard}>
                  📋 Copy scorecard
                </button>
                <a className="btn s" href={WA_LINK} target="_blank" rel="noreferrer">
                  Share on WhatsApp
                </a>
              </div>
            </div>
          ) : (
            <div className="card">
              <span className="kick">Pro speaking tips</span>
              <h3 style={{ marginTop: 4 }}>Beat stage freeze</h3>
              <ul className="mu sm" style={{ paddingLeft: 18, margin: '10px 0 0', lineHeight: 1.7 }}>
                <li>Aim for <b>130–150 WPM</b> — calm, clear pacing.</li>
                <li>Replace <i>“um / like”</i> with a silent 1-second pause.</li>
                <li>Anchor your answer with <b>1 crisp real story</b>.</li>
              </ul>
            </div>
          )}

          {history.length > 0 && (
            <div className="card">
              <span className="kick">Recent booth runs</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {history.map((h, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 13, borderBottom: '1px solid var(--bd)', paddingBottom: 6 }}>
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '65%' }}>
                      <b>{h.grade}</b> · {h.topic}
                    </span>
                    <span className="mu">{h.fluency}% · {h.wpm} WPM</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

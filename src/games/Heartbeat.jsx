import { useEffect, useRef, useState } from 'react'

const LANES = ['D', 'F', 'J', 'K']

function makeChart() {
  const notes = []
  for (let i = 2; i < 100; i++) {
    if (i % 4 === 0 || Math.random() > 0.35) {
      notes.push({ id: i, lane: Math.floor(Math.random() * 4), time: i * 600, judged: false })
    }
  }
  return notes
}

export default function Heartbeat({ onReward = () => {} }) {
  const [difficulty, setDifficulty] = useState('Normal')
  const [playing, setPlaying] = useState(false)
  const [finished, setFinished] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [bestCombo, setBestCombo] = useState(0)
  const [grade, setGrade] = useState('READY?')
  const [counts, setCounts] = useState({ perfect: 0, great: 0, good: 0, miss: 0 })
  const [chart, setChart] = useState([])
  const startRef = useRef(0)
  const elapsedRef = useRef(0)
  const judgedRef = useRef(new Set())
  const rewardedRef = useRef(false)
  const audioRef = useRef(null)

  useEffect(() => {
    if (!playing) return
    let frame
    const update = () => {
      const now = performance.now() - startRef.current
      elapsedRef.current = now
      setElapsed(now)
      chart.forEach(note => {
        if (!judgedRef.current.has(note.id) && now > note.time + 180) {
          judgedRef.current.add(note.id)
          setCounts(old => ({ ...old, miss: old.miss + 1 }))
          setCombo(0)
          setGrade('MISS')
        }
      })
      if (now >= 60000) {
        setPlaying(false)
        setFinished(true)
      } else frame = requestAnimationFrame(update)
    }
    frame = requestAnimationFrame(update)
    return () => cancelAnimationFrame(frame)
  }, [playing, chart])

  useEffect(() => {
    const keyHandler = e => {
      const lane = LANES.indexOf(e.key.toUpperCase())
      if (lane !== -1) hitLane(lane)
    }
    window.addEventListener('keydown', keyHandler)
    return () => window.removeEventListener('keydown', keyHandler)
  })

  function tone(freq = 440) {
    try {
      const Audio = window.AudioContext || window.webkitAudioContext
      if (!audioRef.current) audioRef.current = new Audio()
      const ctx = audioRef.current
      if (ctx.state === 'suspended') ctx.resume()
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.07, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + 0.13)
    } catch {}
  }

  function startGame() {
    setChart(makeChart())
    judgedRef.current = new Set()
    rewardedRef.current = false
    setScore(0)
    setCombo(0)
    setBestCombo(0)
    setCounts({ perfect: 0, great: 0, good: 0, miss: 0 })
    setElapsed(0)
    elapsedRef.current = 0
    setGrade('GO!')
    setFinished(false)
    startRef.current = performance.now()
    setPlaying(true)
    tone(523)
  }

  function hitLane(lane) {
    if (!playing) return
    const now = elapsedRef.current
    const note = chart
      .filter(n => n.lane === lane && !judgedRef.current.has(n.id))
      .sort((a, b) => Math.abs(a.time - now) - Math.abs(b.time - now))[0]

    if (!note || Math.abs(note.time - now) > 180) {
      setGrade('KEEP GOING')
      tone(220 + lane * 60)
      return
    }

    judgedRef.current.add(note.id)
    const diff = Math.abs(note.time - now)
    const result = diff < 65 ? 'perfect' : diff < 125 ? 'great' : 'good'
    const points = result === 'perfect' ? 1000 : result === 'great' ? 700 : 400
    setScore(old => old + points + combo * 10)
    setCombo(old => {
      const next = old + 1
      setBestCombo(best => Math.max(best, next))
      return next
    })
    setCounts(old => ({ ...old, [result]: old[result] + 1 }))
    setGrade(result.toUpperCase())
    tone([523, 659, 784, 988][lane])
  }

  useEffect(() => {
    if (!finished || rewardedRef.current) return
    rewardedRef.current = true
    const total = counts.perfect + counts.great + counts.good + counts.miss
    const accuracy = total ? (counts.perfect + counts.great * 0.7 + counts.good * 0.4) / total : 0
    if (accuracy >= 0.5) onReward(25)
  }, [finished, counts, onReward])

  const total = counts.perfect + counts.great + counts.good + counts.miss
  const accuracy = total ? Math.round((counts.perfect + counts.great * 0.7 + counts.good * 0.4) / total * 100) : 100

  return (
    <section className="heartbeat-game">
      <header className="heartbeat-header">
        <div>
          <small>S2U ARCADE / RHYTHM</small>
          <h2>HEARTBEAT</h2>
          <p>Find the rhythm. Keep the connection.</p>
        </div>
        <div className="heartbeat-score"><small>SCORE</small><strong>{score.toLocaleString()}</strong></div>
      </header>

      {!playing && !finished && (
        <div className="heartbeat-start">
          <p>Choose your difficulty</p>
          <div className="heartbeat-difficulties">
            {['Practice', 'Normal', 'Hard', 'Challenge'].map(item => (
              <button key={item} className={difficulty === item ? 'selected' : ''} onClick={() => setDifficulty(item)}>{item}</button>
            ))}
          </div>
          <button className="heartbeat-start-button" onClick={startGame}>START SESSION</button>
          <small>Use D · F · J · K or tap the four lanes.</small>
        </div>
      )}

      {(playing || finished) && <>
        <div className="heartbeat-stats">
          <span>COMBO <b>{combo}</b></span>
          <span>ACCURACY <b>{accuracy}%</b></span>
          <span>TIME <b>{Math.max(0, Math.ceil((60000 - elapsed) / 1000))}s</b></span>
        </div>
        <div className="heartbeat-board">
          {LANES.map((key, lane) => (
            <button key={key} className="heartbeat-lane" onPointerDown={() => hitLane(lane)}>
              {chart.filter(n => n.lane === lane && !judgedRef.current.has(n.id)).map(note => {
                const top = ((elapsed - (note.time - 2200)) / 2200) * 100
                if (top < -10 || top > 110) return null
                return <span key={note.id} className="heartbeat-note" style={{ top: `${top}%` }} />
              })}
              <span className="heartbeat-hitline" />
              <span className="heartbeat-key">{key}</span>
            </button>
          ))}
          <div className="heartbeat-judgement">{grade}</div>
        </div>
        {finished && <div className="heartbeat-results">
          <h3>SESSION COMPLETE</h3>
          <strong>{score.toLocaleString()}</strong>
          <p>{accuracy}% accuracy · Best combo: {bestCombo}</p>
          <p>Perfect {counts.perfect} · Great {counts.great} · Good {counts.good} · Miss {counts.miss}</p>
          <button onClick={startGame}>PLAY AGAIN</button>
          <button onClick={() => { setFinished(false); setGrade('READY?') }}>BACK</button>
        </div>}
      </>}
    </section>
  )
}

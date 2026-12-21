import { useEffect, useState } from 'react'

const SAVE_KEY = 's2u-signal-eight-v1'

const CASES = [
  {
    id: 'silent-frequency',
    title: 'THE SILENT FREQUENCY',
    subtitle: 'CASE 001 · THE OBSERVATORY',
    intro: 'At 21:08, the observatory received a strange transmission. It lasted only eight seconds before disappearing. Three people were working that evening. Your task is to discover where the signal came from.',
    suspects: ['Mira — Observatory technician', 'Noah — Radio operator', 'Eden — Night researcher'],
    clues: [
      {
        title: 'THE LOGBOOK',
        category: 'DOCUMENT',
        text: 'The observatory antenna was officially switched off at 20:45. The maintenance log was signed by Mira.',
      },
      {
        title: 'THE RADIO RECORD',
        category: 'RECORDING',
        text: 'The transmission was received on the backup receiver, not the main observatory receiver.',
      },
      {
        title: 'THE SHIFT NOTES',
        category: 'DOCUMENT',
        text: 'Noah recorded a brief power fluctuation at 21:05. The backup receiver remained operational.',
      },
      {
        title: 'THE SIGNAL',
        category: 'TRANSMISSION',
        text: 'The decoded message contains the sequence: 3 - 1 - 4 - 1. The sequence matches a pattern in the observatory archive.',
      },
    ],
    puzzle: {
      prompt: 'The archive uses a simple number shift. Each number in the original sequence was increased by 2. What was the original sequence?',
      options: ['1 - 3 - 2 - 3', '5 - 3 - 6 - 3', '3 - 1 - 4 - 1'],
      answer: 0,
      explanation: 'Subtracting 2 from each transmitted number gives 1 - 3 - 2 - 3.',
    },
    timeline: [
      { time: '20:45', event: 'Main antenna switched off' },
      { time: '21:05', event: 'Power fluctuation recorded' },
      { time: '21:08', event: 'Eight-second transmission received' },
    ],
    theories: [
      {
        title: 'A transmission from the backup receiver',
        description: 'The power fluctuation activated an archived signal through the backup system.',
        correct: true,
        ending: 'CASE SOLVED — THE BACKUP SIGNAL',
        result: 'The clues point to the backup receiver. The main antenna was already off, while the backup system remained active after the power fluctuation. The signal was an archived transmission accidentally replayed by the backup system.',
      },
      {
        title: 'Mira secretly activated the main antenna',
        description: 'The technician deliberately sent the message after switching off the antenna.',
        correct: false,
        ending: 'THE MAIN ANTENNA THEORY',
        result: 'The logbook shows the main antenna was switched off. More importantly, the radio record confirms the transmission came through the backup receiver. This theory does not explain the evidence.',
      },
      {
        title: 'Noah created a new transmission',
        description: 'The radio operator used the power fluctuation to send a message.',
        correct: false,
        ending: 'THE OPERATOR THEORY',
        result: 'Noah documented the power fluctuation, but there is no evidence that he created the transmission. The archived number sequence suggests an old signal was replayed.',
      },
    ],
  },
]

function readSave() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || { completed: [], xp: 0 }
  } catch {
    return { completed: [], xp: 0 }
  }
}

export default function SignalEight({ onReward = () => {} }) {
  const [save, setSave] = useState(readSave)
  const [stage, setStage] = useState('brief')
  const [clueIndex, setClueIndex] = useState(0)
  const [collected, setCollected] = useState([])
  const [puzzleAnswer, setPuzzleAnswer] = useState(null)
  const [timelineOrder, setTimelineOrder] = useState([0, 1, 2])
  const [theory, setTheory] = useState(null)
  const [caseResult, setCaseResult] = useState(null)

  const currentCase = CASES[0]
  const solved = save.completed.includes(currentCase.id)

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save))
  }, [save])

  function collectClue(index) {
    setCollected(previous =>
      previous.includes(index) ? previous : [...previous, index]
    )
  }

  function submitTheory() {
    if (theory === null) return

    const selected = currentCase.theories[theory]
    const firstCompletion = selected.correct && !solved

    setCaseResult(selected)

    if (firstCompletion) {
      setSave(previous => ({
        ...previous,
        completed: [...previous.completed, currentCase.id],
        xp: previous.xp + 100,
      }))
      onReward(100)
    }

    setStage('ending')
  }

  function restartCase() {
    setStage('brief')
    setClueIndex(0)
    setCollected([])
    setPuzzleAnswer(null)
    setTimelineOrder([0, 1, 2])
    setTheory(null)
    setCaseResult(null)
  }

  function moveTimeline(index, direction) {
    const next = [...timelineOrder]
    const target = index + direction
    if (target < 0 || target >= next.length) return
    ;[next[index], next[target]] = [next[target], next[index]]
    setTimelineOrder(next)
  }

  const timelineCorrect = timelineOrder.every((value, index) => value === index)

  return (
    <section className="signal-game">
      <header className="signal-header">
        <div>
          <div className="signal-eyebrow">S2U ORIGINAL GAME</div>
          <h2>SIGNAL: 8</h2>
          <p>Every signal leaves a trace.</p>
        </div>
        <div className="signal-xp">
          <strong>{save.xp}</strong>
          <span>CASE XP</span>
        </div>
      </header>

      <div className="signal-casebar">
        <span>CASE 001</span>
        <span>{collected.length}/{currentCase.clues.length} CLUES</span>
        <span>{solved ? 'SOLVED' : 'UNSOLVED'}</span>
      </div>

      {stage === 'brief' && (
        <div className="signal-panel">
          <div className="signal-eyebrow">{currentCase.subtitle}</div>
          <h3>{currentCase.title}</h3>
          <p>{currentCase.intro}</p>
          <h4>PEOPLE ON SHIFT</h4>
          <ul>
            {currentCase.suspects.map(person => <li key={person}>{person}</li>)}
          </ul>
          <button className="signal-button" onClick={() => setStage('evidence')}>
            BEGIN INVESTIGATION →
          </button>
        </div>
      )}

      {stage === 'evidence' && (
        <div className="signal-panel">
          <div className="signal-eyebrow">01 / EVIDENCE ARCHIVE</div>
          <h3>Inspect the evidence</h3>
          <p>Open each record and add useful information to your case file.</p>
          <div className="signal-clue-list">
            {currentCase.clues.map((clue, index) => (
              <button
                key={clue.title}
                className={`signal-clue ${collected.includes(index) ? 'is-collected' : ''}`}
                onClick={() => {
                  setClueIndex(index)
                  collectClue(index)
                }}
              >
                <span>{String(index + 1).padStart(2, '0')} · {clue.category}</span>
                <strong>{clue.title}</strong>
                <small>{collected.includes(index) ? '✓ COLLECTED' : 'OPEN RECORD →'}</small>
              </button>
            ))}
          </div>

          {collected.includes(clueIndex) && (
            <div className="signal-clue-detail">
              <span>RECORD DETAILS</span>
              <h4>{currentCase.clues[clueIndex].title}</h4>
              <p>{currentCase.clues[clueIndex].text}</p>
            </div>
          )}

          <button
            className="signal-button"
            disabled={collected.length !== currentCase.clues.length}
            onClick={() => setStage('decode')}
          >
            CONTINUE TO DECODING →
          </button>
          {collected.length !== currentCase.clues.length && (
            <small className="signal-hint">Collect all four clues first.</small>
          )}
        </div>
      )}

      {stage === 'decode' && (
        <div className="signal-panel">
          <div className="signal-eyebrow">02 / SIGNAL ANALYSIS</div>
          <h3>Decode the transmission</h3>
          <p>{currentCase.puzzle.prompt}</p>
          <div className="signal-options">
            {currentCase.puzzle.options.map((option, index) => (
              <button
                key={option}
                className={puzzleAnswer === index ? 'selected' : ''}
                onClick={() => setPuzzleAnswer(index)}
              >
                {option}
              </button>
            ))}
          </div>
          {puzzleAnswer !== null && (
            <div className="signal-feedback">
              {puzzleAnswer === currentCase.puzzle.answer
                ? '✓ Correct. The archive pattern matches.'
                : 'Not quite. Recheck the direction of the number shift.'}
            </div>
          )}
          <button
            className="signal-button"
            disabled={puzzleAnswer !== currentCase.puzzle.answer}
            onClick={() => setStage('timeline')}
          >
            VERIFY TIMELINE →
          </button>
        </div>
      )}

      {stage === 'timeline' && (
        <div className="signal-panel">
          <div className="signal-eyebrow">03 / EVENT RECONSTRUCTION</div>
          <h3>Reconstruct the timeline</h3>
          <p>Arrange these events from earliest to latest. Use the arrows to move each event.</p>
          <div className="signal-timeline">
            {timelineOrder.map((eventIndex, position) => (
              <div className="signal-time-row" key={eventIndex}>
                <span>{position + 1}</span>
                <div>
                  <strong>{currentCase.timeline[eventIndex].time}</strong>
                  <p>{currentCase.timeline[eventIndex].event}</p>
                </div>
                <div className="signal-arrows">
                  <button onClick={() => moveTimeline(position, -1)} disabled={position === 0}>↑</button>
                  <button onClick={() => moveTimeline(position, 1)} disabled={position === 2}>↓</button>
                </div>
              </div>
            ))}
          </div>
          {timelineCorrect && (
            <div className="signal-feedback">✓ Timeline confirmed.</div>
          )}
          <button
            className="signal-button"
            disabled={!timelineCorrect}
            onClick={() => setStage('deduction')}
          >
            FORM YOUR THEORY →
          </button>
        </div>
      )}

      {stage === 'deduction' && (
        <div className="signal-panel">
          <div className="signal-eyebrow">04 / FINAL DEDUCTION</div>
          <h3>What happened?</h3>
          <p>Review the evidence and choose the explanation that best fits the facts.</p>
          <div className="signal-theories">
            {currentCase.theories.map((item, index) => (
              <button
                key={item.title}
                className={theory === index ? 'selected' : ''}
                onClick={() => setTheory(index)}
              >
                <strong>{String.fromCharCode(65 + index)}. {item.title}</strong>
                <span>{item.description}</span>
              </button>
            ))}
          </div>
          <button className="signal-button" disabled={theory === null} onClick={submitTheory}>
            SUBMIT CONCLUSION →
          </button>
        </div>
      )}

      {stage === 'ending' && caseResult && (
        <div className="signal-panel signal-ending">
          <div className="signal-eyebrow">CASE REPORT / 001</div>
          <h3>{caseResult.ending}</h3>
          <p>{caseResult.result}</p>
          {caseResult.correct ? (
            <div className="signal-success">
              <strong>+100 XP</strong>
              <span>{solved ? 'Case previously completed.' : 'First case completed!'}</span>
            </div>
          ) : (
            <div className="signal-feedback">
              Case not solved. Review the evidence and try again.
            </div>
          )}
          <button className="signal-button" onClick={restartCase}>
            {caseResult.correct ? 'REVIEW CASE ↻' : 'TRY AGAIN ↻'}
          </button>
        </div>
      )}
    </section>
  )
}

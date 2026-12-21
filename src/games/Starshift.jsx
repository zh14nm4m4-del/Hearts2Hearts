import { useEffect, useState } from 'react'

const SIZE = 5
const SAVE_KEY = 's2u-starshift-v1'

function makePuzzle(difficulty) {
  const board = Array(SIZE * SIZE).fill(false)
  const count = difficulty === 'Easy' ? 5 : difficulty === 'Normal' ? 9 : 14

  for (let i = 0; i < count; i++) {
    const index = Math.floor(Math.random() * board.length)
    toggle(board, index)
  }

  return board
}

function toggle(board, index) {
  const row = Math.floor(index / SIZE)
  const col = index % SIZE
  const positions = [
    [row, col],
    [row - 1, col],
    [row + 1, col],
    [row, col - 1],
    [row, col + 1],
  ]

  positions.forEach(([r, c]) => {
    if (r >= 0 && r < SIZE && c >= 0 && c < SIZE) {
      board[r * SIZE + c] = !board[r * SIZE + c]
    }
  })
}

function loadBest() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}
  } catch {
    return {}
  }
}

export default function Starshift({ onReward }) {
  const [difficulty, setDifficulty] = useState('Normal')
  const [board, setBoard] = useState(() => makePuzzle('Normal'))
  const [moves, setMoves] = useState(0)
  const [startedAt, setStartedAt] = useState(null)
  const [seconds, setSeconds] = useState(0)
  const [best, setBest] = useState(loadBest)
  const [completed, setCompleted] = useState(false)

  useEffect(() => {
    if (!startedAt || completed) return
    const timer = setInterval(() => {
      setSeconds(Math.floor((Date.now() - startedAt) / 1000))
    }, 1000)
    return () => clearInterval(timer)
  }, [startedAt, completed])

  const startNew = (level = difficulty) => {
    setDifficulty(level)
    setBoard(makePuzzle(level))
    setMoves(0)
    setSeconds(0)
    setStartedAt(null)
    setCompleted(false)
  }

  const tapStar = (index) => {
    if (completed) return

    const next = [...board]
    toggle(next, index)
    setBoard(next)
    setMoves(value => value + 1)
    if (!startedAt) setStartedAt(Date.now())

    if (next.every(value => !value)) {
      const finalMoves = moves + 1
      const finalSeconds = startedAt
        ? Math.floor((Date.now() - startedAt) / 1000)
        : 0

      setCompleted(true)
      setSeconds(finalSeconds)

      const previous = best[difficulty]
      const isBest = !previous || finalMoves < previous.moves

      if (isBest) {
        const updated = {
          ...best,
          [difficulty]: { moves: finalMoves, seconds: finalSeconds },
        }
        setBest(updated)
        localStorage.setItem(SAVE_KEY, JSON.stringify(updated))
      }

      onReward?.(difficulty === 'Easy' ? 20 : difficulty === 'Normal' ? 35 : 50)
    }
  }

  const formatTime = (value) =>
    `${Math.floor(value / 60).toString().padStart(2, '0')}:${(value % 60).toString().padStart(2, '0')}`

  return (
    <section className="starshift">
      <div className="starshift-top">
        <span>PUZZLE WORLD · 01</span>
        <span>✦ STARSHIFT</span>
      </div>

      <div className="starshift-title">
        <div>
          <p className="starshift-label">RESTORE THE CONSTELLATION</p>
          <h2>Light up the night.</h2>
          <p>Switch off every star to complete the constellation.</p>
        </div>
        <div className="starshift-emblem">✳</div>
      </div>

      <div className="starshift-difficulties">
        {['Easy', 'Normal', 'Hard'].map(level => (
          <button
            key={level}
            className={difficulty === level ? 'chosen' : ''}
            onClick={() => startNew(level)}
          >
            {level}
          </button>
        ))}
      </div>

      <div className="starshift-stats">
        <div><small>MOVES</small><strong>{moves}</strong></div>
        <div><small>TIME</small><strong>{formatTime(seconds)}</strong></div>
        <div>
          <small>STARS LEFT</small>
          <strong>{board.filter(Boolean).length}</strong>
        </div>
      </div>

      <div className="starshift-board">
        {board.map((lit, index) => (
          <button
            key={index}
            aria-label={`Star ${index + 1}${lit ? ' on' : ' off'}`}
            className={`starshift-cell ${lit ? 'lit' : ''}`}
            onClick={() => tapStar(index)}
            disabled={completed}
          >
            {lit ? '✦' : '·'}
          </button>
        ))}
      </div>

      {completed ? (
        <div className="starshift-win">
          <span>✧ CONSTELLATION RESTORED ✧</span>
          <h3>Beautifully solved!</h3>
          <p>{moves} moves · {formatTime(seconds)}</p>
          <p>Your reward has been added to your arcade XP.</p>
          <button onClick={() => startNew()}>Play again</button>
        </div>
      ) : (
        <div className="starshift-help">
          Tap a star to switch it and its four neighbours. Turn every star off.
        </div>
      )}

      <div className="starshift-record">
        <span>PERSONAL RECORD · {difficulty.toUpperCase()}</span>
        <strong>
          {best[difficulty]
            ? `${best[difficulty].moves} moves · ${formatTime(best[difficulty].seconds)}`
            : 'No record yet'}
        </strong>
      </div>
    </section>
  )
}

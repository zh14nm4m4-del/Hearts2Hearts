import { useEffect, useState } from 'react'
import './Arcade.css'
import Starshift from './Starshift.jsx'
import DreamRun from './DreamRun.jsx'
import SignalEight from './SignalEight.jsx'
import Heartbeat from './Heartbeat.jsx'

const games = [
  {
    id: 'heartbeat',
    name: 'HEARTBEAT',
    type: 'RHYTHM',
    description: 'Feel the beat. Hit every note.',
    symbol: '♫',
    theme: 'heartbeat',
    status: 'IN DEVELOPMENT',
  },
  {
    id: 'starshift',
    name: 'STARSHIFT',
    type: 'PUZZLE',
    description: 'Rotate, connect, and solve.',
    symbol: '✳',
    theme: 'starshift',
    status: 'IN DEVELOPMENT',
  },
  {
    id: 'dream-run',
    name: 'DREAM RUN',
    type: 'ENDLESS RUNNER',
    description: 'Run beyond the edge of the sky.',
    symbol: '↗',
    theme: 'dreamrun',
    status: 'IN DEVELOPMENT',
  },
  {
    id: 'signal-8',
    name: 'SIGNAL: 8',
    type: 'MYSTERY',
    description: 'Decode the signal. Find the truth.',
    symbol: '⌁',
    theme: 'signal',
    status: 'IN DEVELOPMENT',
  },
]

const SAVE_KEY = 's2u-arcade-progress-v1'

function loadProgress() {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY)) || {
      xp: 0,
      achievements: [],
      records: {},
    }
  } catch {
    return { xp: 0, achievements: [], records: {} }
  }
}

export default function Arcade() {
  const [progress, setProgress] = useState(loadProgress)
  const [selectedGame, setSelectedGame] = useState(null)

  useEffect(() => {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress))
  }, [progress])

  const level = Math.floor(progress.xp / 250) + 1
  const levelProgress = progress.xp % 250

  return (
    <div className="arcade">
      <section className="arcade-profile">
        <div>
          <span className="arcade-kicker">S2U ARCADE PROFILE</span>
          <h2>PLAYER LEVEL {String(level).padStart(2, '0')}</h2>
          <p>{progress.xp} XP earned · Your progress is saved on this device.</p>
        </div>
        <div className="arcade-level-mark">LV.{level}</div>
        <div className="arcade-xp-track">
          <div style={{ width: `${(levelProgress / 250) * 100}%` }} />
        </div>
        <small>{levelProgress} / 250 XP to next level</small>
      </section>

      <div className="arcade-heading">
        <div>
          <span className="arcade-kicker">FOUR WORLDS. ONE PLAYER.</span>
          <h2>Choose your game.</h2>
        </div>
        <span className="arcade-game-count">04 GAMES</span>
      </div>

      <div className="arcade-game-grid">
        {games.map((game, index) => (
          <button
            key={game.id}
            className={`arcade-game-card ${game.theme} ${selectedGame === game.id ? 'active' : ''}`}
            onClick={() => setSelectedGame(selectedGame === game.id ? null : game.id)}
          >
            <div className="arcade-card-top">
              <span>{game.type}</span>
              <span>0{index + 1}</span>
            </div>
            <div className="arcade-game-symbol">{game.symbol}</div>
            <div className="arcade-card-bottom">
              <h3>{game.name}</h3>
              <p>{game.description}</p>
              <span className="arcade-status">{game.status}</span>
            </div>
          </button>
        ))}
      </div>

      {selectedGame === 'starshift' && (
        <Starshift onReward={(amount) => setProgress(old => ({ ...old, xp: old.xp + amount }))} />
      )}

      
      {selectedGame === 'heartbeat' && (
        <Heartbeat onReward={(amount) => setProgress(old => ({ ...old, xp: old.xp + amount }))} />
      )}
{selectedGame === 'dream-run' && (
        <DreamRun onReward={(amount) => setProgress(old => ({ ...old, xp: old.xp + amount }))} />
      )}

      {selectedGame === 'signal-8' && (
        <SignalEight onReward={(amount) => setProgress(old => ({ ...old, xp: old.xp + amount }))} />
      )}

      {selectedGame && !['starshift', 'dream-run', 'signal-8'].includes(selectedGame) && (
        <section className="arcade-selected">
          <span className="arcade-kicker">GAME INFORMATION</span>
          <h2>{games.find(game => game.id === selectedGame)?.name}</h2>
          <p>This game is being built as part of the S2U Arcade.</p>
          <button onClick={() => setSelectedGame(null)}>Back to games</button>
        </section>
      )}

      <section className="arcade-footer">
        <span>PERSONAL ARCADE</span>
        <p>Private play · Local saves · No public leaderboard</p>
      </section>
    </div>
  )
}

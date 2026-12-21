
import { useState, useEffect } from 'react'
import h2hLogo from './assets/h2h-logo.svg'
import Arcade from './games/Arcade.jsx'
import './App.css'

const members = [
  { name: 'Carmen', file: 'carmen.jpg' },
  { name: 'Jiwoo', file: 'jiwoo.jpg' },
  { name: 'Yuha', file: 'yuha.jpg' },
  { name: 'Stella', file: 'stella.jpg' },
  { name: 'Juun', file: 'juun.jpg' },
  { name: 'A-na', file: 'ana.jpg' },
  { name: 'Ian', file: 'ian.jpg' },
  { name: 'Ye-on', file: 'yeon.jpg' },
]

const photos = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/members/*.jpg', {
    eager: true,
    query: '?url',
    import: 'default',
  })).map(([path, url]) => [path.split('/').pop(), url])
)

const sections = [
  { name: 'Home', icon: '⌂', description: 'Your H2H dashboard' },
  { name: 'Members', icon: '✦', description: 'Profiles and member quiz' },
  { name: 'Music', icon: '♫', description: 'Discography, radio and quiz' },
  { name: 'Schedule & Awards', icon: '▦', description: 'Events, timeline and awards' },
  { name: 'Media', icon: '▧', description: 'Wallpapers, YouTube and Weverse' },
  { name: 'Playground', icon: '✧', description: 'Games and H2H Universe' },
  { name: 'Collection', icon: '▣', description: 'Photocards, albums and museum' },
]

const awards = [
  { year: '2025', ceremony: 'MAMA Awards', award: 'Olive Young K-Beauty Artist' },
  { year: '2025', ceremony: 'The Fact Music Awards', award: 'Next Leader Award' },
  { year: '2025', ceremony: 'Asia Star Entertainer Awards', award: 'The Best New Artist' },
  { year: '2025', ceremony: 'Korea Grand Music Awards', award: 'IS Rising Star' },
  { year: '2026', ceremony: 'Asia Artist Awards', award: 'Best Artist Award (Singer)' },
  { year: '2026', ceremony: 'Asia Artist Awards', award: 'Best Music Video — “RUDE!”' },
]

const albumCovers = Object.fromEntries(
  Object.entries(import.meta.glob('./assets/albums/*.jpg', {
    eager: true,
    query: '?url',
    import: 'default',
  })).map(([path, url]) => [path.split('/').pop(), url])
)

const musicReleases = [
  {
    title: 'Next Chapter',
    type: 'Digital Single',
    date: 'October 16, 2026',
    tracks: ['Next Chapter'],
    cover: albumCovers['next-chapter.jpg'],
  },
  {
    title: 'ICONIC HEART (Korean Version)',
    type: 'Digital Single',
    date: 'October 5, 2026',
    tracks: ['ICONIC HEART (Korean Version)'],
    cover: albumCovers['iconic-heart-korean.jpg'],
  },
  {
    title: 'Moonride',
    type: 'Digital Single',
    date: 'September 9, 2026',
    tracks: ['Moonride'],
    cover: albumCovers['moonride.jpg'],
  },
  {
    title: 'ICONIC HEART (Japanese Version)',
    type: '1st Japanese Single',
    date: 'August 12, 2026',
    tracks: [
      'ICONIC HEART',
      'Lemon Tang (Japanese Ver.)',
      'RUDE! (Japanese Ver.)',
    ],
    cover: albumCovers['iconic-heart-japanese.jpg'],
  },
  {
    title: 'Lemon Tang',
    type: '2nd Mini Album',
    date: 'June 22, 2026',
    tracks: [
      'Lemon Tang',
      '15-LOVE',
      'Baby Steps',
      'heart emoji (♡)',
      'Secret Recipe',
      'RUDE!',
    ],
    cover: albumCovers['lemon-tang.jpg'],
  },
  {
    title: 'iScreaM Vol.39 : RUDE! Remixes',
    type: 'Remix Single',
    date: 'March 27, 2026',
    tracks: [
      'RUDE! (Silly Silky Remix)',
      'RUDE! (yunji Remix)',
      'RUDE!',
    ],
    cover: albumCovers['rude-remixes.jpg'],
  },
  {
    title: 'RUDE!',
    type: 'Digital Single',
    date: 'February 20, 2026',
    tracks: ['RUDE!'],
    cover: albumCovers['rude.jpg'],
  },
  {
    title: 'ScreaM Rookies : The Chase (Remixes)',
    type: 'Remix Single',
    date: 'December 17, 2025',
    tracks: [
      'The Chase (0to Remix)',
      'The Chase (YOHAN Remix)',
      'The Chase (SONGUN Remix)',
      'The Chase (Arti & Suchan Kim Remix)',
      'The Chase (SOR Remix)',
    ],
    cover: albumCovers['the-chase-remixes.jpg'],
  },
  {
    title: 'FOCUS (Remixes)',
    type: 'Remix EP',
    date: 'November 21, 2025',
    tracks: [
      'FOCUS (Jaebin Remix)',
      'FOCUS (DJ Seinfeld Remix)',
      'FOCUS (Young Franco Remix)',
      'FOCUS (sooyeon Remix)',
      'FOCUS',
    ],
    cover: albumCovers['focus-remixes.jpg'],
  },
  {
    title: 'FOCUS',
    type: '1st Mini Album',
    date: 'October 20, 2025',
    tracks: [
      'FOCUS',
      'Apple Pie',
      'Pretty Please',
      'Flutter',
      'Blue Moon',
    ],
    cover: albumCovers['focus.jpg'],
  },
  {
    title: 'Pretty Please',
    type: 'Digital Single',
    date: 'September 24, 2025',
    tracks: ['Pretty Please'],
    cover: albumCovers['pretty-please.jpg'],
  },
  {
    title: 'STYLE',
    type: 'Digital Single',
    date: 'June 18, 2025',
    tracks: ['STYLE'],
    cover: albumCovers['style.jpg'],
  },
  {
    title: 'The Chase',
    type: 'Debut Single Album',
    date: 'February 24, 2025',
    tracks: ['The Chase', 'Butterflies'],
    cover: albumCovers['the-chase.jpg'],
  },
]

function App() {
  const [page, setPage] = useState('Home')
  const [menuOpen, setMenuOpen] = useState(false)
  const [member, setMember] = useState('All')
  const [musicTab, setMusicTab] = useState('Discography')
  const [expandedAlbum, setExpandedAlbum] = useState('')
  const [weverseTab, setWeverseTab] = useState('Feed')
  const [collectedCards, setCollectedCards] = useState(() => JSON.parse(localStorage.getItem('h2h-cards') || '[]'))
  const [ownedAlbums, setOwnedAlbums] = useState(() => JSON.parse(localStorage.getItem('h2h-albums') || '[]'))
  const [museumEra, setMuseumEra] = useState('Debut era')
  const [radioMood, setRadioMood] = useState('All')
  const [missionDone, setMissionDone] = useState(() => JSON.parse(localStorage.getItem('h2h-missions') || '{}'))
  const [personalityAnswers, setPersonalityAnswers] = useState([])
  const [personalityResult, setPersonalityResult] = useState('')
  const [showcaseTab, setShowcaseTab] = useState('All')

  const weversePages = {
    Feed: 'https://weverse.io/hearts2hearts/feed',
    Media: 'https://weverse.io/hearts2hearts/media',
    LIVE: 'https://weverse.io/hearts2hearts/live',
  }

  const [videos, setVideos] = useState([])
  const [nextPageToken, setNextPageToken] = useState(null)
  const [youtubeLoading, setYoutubeLoading] = useState(false)
  const [youtubeError, setYoutubeError] = useState('')
  const [youtubeTab, setYoutubeTab] = useState('Videos')
  const [selectedVideo, setSelectedVideo] = useState(null)

  async function loadVideos(pageToken = null) {
    setYoutubeLoading(true)
    setYoutubeError('')

    try {
      const url = new URL('/api/youtube/videos', window.location.origin)
      if (pageToken) url.searchParams.set('pageToken', pageToken)

      const response = await fetch(url)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Could not load videos.')
      }

      setVideos(current => pageToken ? [...current, ...data.videos] : data.videos)
      setNextPageToken(data.nextPageToken)
    } catch (error) {
      setYoutubeError(error.message)
    } finally {
      setYoutubeLoading(false)
    }
  }

  useEffect(() => {
    if (page === 'YouTube') {
      setVideos([])
      setNextPageToken(null)
      loadVideos()
    }
  }, [page])


  useEffect(() => { localStorage.setItem('h2h-cards', JSON.stringify(collectedCards)) }, [collectedCards])
  useEffect(() => { localStorage.setItem('h2h-albums', JSON.stringify(ownedAlbums)) }, [ownedAlbums])

  const openPack = () => {
    const person = members[Math.floor(Math.random() * members.length)]
    const roll = Math.random()
    const rarity = roll > .96 ? 'Legendary' : roll > .78 ? 'Rare' : roll > .48 ? 'Uncommon' : 'Common'
    const card = { ...person, id: `${Date.now()}-${Math.random()}`, rarity, design: ['Starlight', 'Polaroid', 'Concert', 'Dreamscape'][Math.floor(Math.random() * 4)] }
    setCollectedCards(old => [...old, card])
    completeMission('open-pack')
  }

  const ownedCount = (name) => collectedCards.filter(card => card.name === name).length
  const museumEntries = {
    'Debut era': { date: 'February 2025', title: 'The Chase', text: 'Explore the group’s debut era through The Chase and Butterflies, the first chapter of the Hearts2Hearts discography.', releases: ['The Chase'] },
    'STYLE era': { date: 'June 2025', title: 'STYLE', text: 'A bright digital-single era that expanded the group’s early musical identity.', releases: ['STYLE'] },
    'FOCUS era': { date: 'October 2025', title: 'FOCUS', text: 'The first mini-album era, featuring FOCUS, Apple Pie, Pretty Please, Flutter and Blue Moon.', releases: ['FOCUS'] },
    'Lemon Tang era': { date: 'June 2026', title: 'Lemon Tang', text: 'A six-track mini album era including Lemon Tang, 15-LOVE, Baby Steps, heart emoji (♡), Secret Recipe and RUDE!.', releases: ['Lemon Tang'] },
    'RUDE! era': { date: 'February 2026', title: 'RUDE!', text: 'A digital single era centered on RUDE!, followed by remix releases.', releases: ['RUDE!'] },
  }

  const todayKey = new Date().toLocaleDateString('en-CA')
  const dailyMissions = [
    { id: 'visit-music', title: 'Visit the music page', reward: 10 },
    { id: 'open-pack', title: 'Open a virtual photocard pack', reward: 15 },
  ]
  const completeMission = (id) => {
    setMissionDone(old => {
      const next = { ...old, [todayKey]: [...new Set([...(old[todayKey] || []), id])] }
      localStorage.setItem('h2h-missions', JSON.stringify(next))
      return next
    })
  }
  useEffect(() => {
    if (page === 'Music') completeMission('visit-music')
  }, [page])
  const radioTracks = [
    { title: 'The Chase', mood: 'Bright', link: 'https://open.spotify.com/search/Hearts2Hearts%20The%20Chase' },
    { title: 'Butterflies', mood: 'Soft', link: 'https://open.spotify.com/search/Hearts2Hearts%20Butterflies' },
    { title: 'STYLE', mood: 'Bright', link: 'https://open.spotify.com/search/Hearts2Hearts%20STYLE' },
    { title: 'Pretty Please', mood: 'Soft', link: 'https://open.spotify.com/search/Hearts2Hearts%20Pretty%20Please' },
    { title: 'FOCUS', mood: 'Energy', link: 'https://open.spotify.com/search/Hearts2Hearts%20FOCUS' },
    { title: 'RUDE!', mood: 'Energy', link: 'https://open.spotify.com/search/Hearts2Hearts%20RUDE' },
    { title: 'Lemon Tang', mood: 'Bright', link: 'https://open.spotify.com/search/Hearts2Hearts%20Lemon%20Tang' },
    { title: 'Moonride', mood: 'Chill', link: 'https://open.spotify.com/search/Hearts2Hearts%20Moonride' },
  ]
  const personalityQuestions = [
    { q: 'Your ideal free day?', a: ['Trying something new', 'Relaxing with music', 'Making plans with friends', 'Creating something'] },
    { q: 'Pick a team role.', a: ['The idea starter', 'The calm supporter', 'The energetic motivator', 'The thoughtful planner'] },
    { q: 'Choose a vibe.', a: ['Bright and playful', 'Calm and dreamy', 'Bold and confident', 'Curious and creative'] },
  ]
  const personalityMembers = ['Carmen', 'Jiwoo', 'Yuha', 'Stella', 'Juun', 'A-na', 'Ian', 'Ye-on']
  const finishPersonality = () => {
    const index = personalityAnswers.reduce((sum, answer) => sum + answer, 0) % personalityMembers.length
    setPersonalityResult(personalityMembers[index])
  }

  const navigate = (name) => {
    setPage(name)
    setMenuOpen(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <div className="app-shell">
      {menuOpen && (
        <div className="overlay" onClick={() => setMenuOpen(false)}>
          <aside className="drawer" onClick={(e) => e.stopPropagation()}>
            <div className="drawer-top">
              <img
                className="drawer-logo"
                src={h2hLogo}
                alt="Hearts2Hearts"
              />
              <button
                className="close-button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close menu"
              >
                ×
              </button>
            </div>

            <p className="drawer-subtitle">
              Your Hearts2Hearts fan space.
            </p>

            <div className="drawer-label">EXPLORE</div>

            <nav className="drawer-nav">
              {sections.map((item) => (
                <button
                  key={item.name}
                  className={page === item.name ? 'nav-item active' : 'nav-item'}
                  onClick={() => navigate(item.name)}
                >
                  <span className="nav-icon">{item.icon}</span>

                  <span className="nav-copy">
                    <strong>{item.name}</strong>
                    <small>{item.description}</small>
                  </span>

                  <span className="nav-arrow">›</span>
                </button>
              ))}
            </nav>

            <div className="drawer-footer">
              HEARTS2HEARTS · S2U
            </div>
          </aside>
        </div>
      )}

      <header className="topbar">
        <button
          className="menu-button"
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>

        <button
          className="wordmark"
          onClick={() => navigate('Home')}
          aria-label="Hearts2Hearts home"
        >
          <img src={h2hLogo} alt="Hearts2Hearts" />
        </button>

        <button
          className="profile-button"
          aria-label="Members"
          onClick={() => navigate('Members')}
        >
          ✦
        </button>
      </header>

      <main className="main-content">
        {page === 'Home' && (
          <>
            <section className="welcome-row">
              <div>
                <p className="eyebrow">THE OFFICIAL FAN SPACE</p>
                <h1>
                  Welcome, <span>S2U.</span>
                </h1>
                <p className="welcome-text">
                  Everything Hearts2Hearts, all in one place.
                </p>
              </div>
            </section>

            <section className="feature-panel home-missions">
              <p className="eyebrow">DAILY MISSIONS</p><h2>Your S2U check-in</h2>
              <p className="feature-muted">Complete small fan activities and collect points. Progress resets each day on this device.</p>
              <div className="mission-list">{dailyMissions.map(task => { const done=(missionDone[todayKey]||[]).includes(task.id); return <div className="mission-row" key={task.id}><span>{done?'✓':'✦'}</span><strong>{task.title}</strong><small>+{task.reward} pts</small><button disabled={done} onClick={()=>{ if(task.id==='visit-music') navigate('Music'); else if(task.id==='open-pack') navigate('Collection'); else navigate('Playground'); }}>{done?'Done':'Start'}</button></div> })}</div>
              <p className="feature-muted">Earned today: {dailyMissions.filter(t=>(missionDone[todayKey]||[]).includes(t.id)).reduce((sum,t)=>sum+t.reward,0)} points</p>
            </section>

            <section className="hero-card">
              <div className="hero-content">
                <span className="hero-tag">HEARTS2HEARTS</span>

                <h2>
                  Eight members.
                  <br />
                  One universe.
                </h2>

                <p>Explore the world of Hearts2Hearts.</p>

                <button
                  className="hero-button"
                  onClick={() => navigate('Members')}
                >
                  Discover the members <span>→</span>
                </button>
              </div>

              <div className="hero-photo-grid">
                {members.slice(0, 4).map((person) => (
                  <img
                    key={person.name}
                    src={photos[person.file]}
                    alt={person.name}
                  />
                ))}
              </div>
            </section>

            <section className="section-block">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">EXPLORE</p>
                  <h2>Your H2H hub</h2>
                </div>
              </div>

              <div className="quick-grid">
                {[
                  ['YouTube', '▷', 'Videos & Shorts'],
                  ['Wallpapers', '▧', 'Phone backgrounds'],
                  ['Weverse', '♡', 'Community'],
                  ['Schedule', '▦', 'Latest events'],
                ].map(([name, icon, description]) => (
                  <button
                    className="quick-card"
                    key={name}
                    onClick={() => navigate(name)}
                  >
                    <span className="quick-icon">{icon}</span>
                    <strong>{name}</strong>
                    <small>{description}</small>
                    <span className="quick-arrow">↗</span>
                  </button>
                ))}
              </div>
            </section>

            <section className="section-block member-preview">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">GET TO KNOW THEM</p>
                  <h2>Meet the members</h2>
                </div>

                <button
                  className="text-link"
                  onClick={() => navigate('Members')}
                >
                  View all →
                </button>
              </div>

              <div className="member-row">
                {members.map((person) => (
                  <button
                    className="member-chip"
                    key={person.name}
                    onClick={() => navigate('Members')}
                  >
                    <img
                      className="member-avatar"
                      src={photos[person.file]}
                      alt={person.name}
                    />
                    <small>{person.name}</small>
                  </button>
                ))}
              </div>
            </section>
          </>
        )}

        {page !== 'Home' && (
          <section className="page-section">
            <p className="eyebrow">HEARTS2HEARTS · EXPLORE</p>
            <h1>{page}</h1>

            <p className="page-intro">
              {page === 'Wallpapers' &&
                'Find a new background featuring your favorite member.'}
              {page === 'YouTube' &&
                'Videos, performances, and Shorts.'}
              {page === 'Weverse' &&
                'Community updates and member posts.'}
              {page === 'Music' &&
                'Explore Hearts2Hearts music.'}
              {page === 'Members' &&
                'Get to know all eight members.'}
              {page === 'Schedule' &&
                'Events, birthdays, and announcements.'}
              {page === 'Schedule & Awards' && 'A timeline of H2H milestones and verified award wins.'}
              {page === 'Media' && 'Official videos, community links and member wallpapers.'}
              {page === 'Playground' && 'Four original games. One personal arcade.'}
              {page === 'Collection' && 'Build your own Hearts2Hearts fan collection.'}
            </p>

            {page === 'Members' && <article className="feature-panel personality-panel"><p className="eyebrow">PERSONALITY MATCH</p><h2>Which member matches your vibe?</h2>{!personalityResult ? <><p className="feature-muted">A just-for-fun fan quiz — not a real personality assessment.</p>{personalityQuestions.map((q,i)=><div className="personality-question" key={q.q}><strong>{i+1}. {q.q}</strong><div className="answer-row">{q.a.map((answer,j)=><button className={`answer-button ${personalityAnswers[i]===j?'selected':''}`} key={answer} onClick={()=>setPersonalityAnswers(old=>{const next=[...old];next[i]=j;return next})}>{answer}</button>)}</div></div>)}<button className="feature-action" disabled={personalityAnswers.length!==3||personalityAnswers.some(x=>x===undefined)} onClick={finishPersonality}>Reveal my match</button></> : <div className="discovery-card"><h3>Your match: {personalityResult}</h3><p>Explore {personalityResult}’s member profile and see what you have in common.</p><button className="feature-action" onClick={()=>{setPersonalityResult('');setPersonalityAnswers([])}}>Retake quiz</button></div>}</article>}

            {page === 'Members' && (
              <div className="member-list">
                {members.map((person) => (
                  <article className="member-card" key={person.name}>
                    <img
                      src={photos[person.file]}
                      alt={person.name}
                    />

                    <div>
                      <strong>{person.name}</strong>
                      <small>HEARTS2HEARTS</small>
                    </div>

                    <span className="member-sparkle">↗</span>
                  </article>
                ))}
              </div>
            )}

            {page === 'Weverse' && (
              <div className="weverse-page">
                <div className="weverse-hero">
                  <div className="weverse-hero-content">
                    <span className="weverse-eyebrow">OFFICIAL COMMUNITY</span>
                    <h2>Hearts2Hearts</h2>
                    <p>Stay connected with the members and their latest updates.</p>
                    <a
                      href="https://weverse.io/hearts2hearts/feed"
                      target="_blank"
                      rel="noreferrer"
                      className="weverse-primary-link"
                    >
                      Open Weverse ↗
                    </a>
                  </div>
                  <img src={h2hLogo} alt="" />
                </div>

                <div className="weverse-section-heading">
                  <h3>Explore community</h3>
                  <p>Official Hearts2Hearts content</p>
                </div>

                <div className="weverse-links-grid">
                  <a href="https://weverse.io/hearts2hearts/feed"
                    target="_blank" rel="noreferrer"
                    className="weverse-link-card">
                    <span>♡</span>
                    <div><strong>Feed</strong><small>Community posts and updates</small></div>
                    <b>↗</b>
                  </a>

                  <a href="https://weverse.io/hearts2hearts/highlight"
                    target="_blank" rel="noreferrer"
                    className="weverse-link-card">
                    <span>✦</span>
                    <div><strong>Highlight</strong><small>Recent activity and popular content</small></div>
                    <b>↗</b>
                  </a>

                  <a href="https://weverse.io/h2h/media"
                    target="_blank" rel="noreferrer"
                    className="weverse-link-card">
                    <span>▷</span>
                    <div><strong>Media</strong><small>Official photos and videos</small></div>
                    <b>↗</b>
                  </a>

                  <a href="https://weverse.io/hearts2hearts/live"
                    target="_blank" rel="noreferrer"
                    className="weverse-link-card">
                    <span>◉</span>
                    <div><strong>LIVE</strong><small>Live broadcasts and past streams</small></div>
                    <b>↗</b>
                  </a>

                  <a href="https://weverse.io/hearts2hearts/notice/24845"
                    target="_blank" rel="noreferrer"
                    className="weverse-link-card">
                    <span>▤</span>
                    <div><strong>Community guide</strong><small>Official notices and information</small></div>
                    <b>↗</b>
                  </a>
                </div>

                <div className="weverse-viewer-section">
                  <div className="weverse-section-heading">
                    <h3>Weverse inside the app</h3>
                    <p>Browse official Hearts2Hearts pages.</p>
                  </div>

                  <div className="weverse-viewer-tabs">
                    {Object.keys(weversePages).map((tab) => (
                      <button
                        key={tab}
                        className={weverseTab === tab ? 'active' : ''}
                        onClick={() => setWeverseTab(tab)}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>

                  <div className="weverse-iframe-wrap">
                    <iframe
                      key={weverseTab}
                      src={weversePages[weverseTab]}
                      title={`Hearts2Hearts Weverse ${weverseTab}`}
                      loading="lazy"
                      allow="autoplay; encrypted-media; picture-in-picture"
                    />
                  </div>

                  <a
                    className="weverse-fallback-link"
                    href={weversePages[weverseTab]}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Having trouble viewing? Open {weverseTab} on Weverse ↗
                  </a>
                </div>

                <div className="weverse-section-heading">
                  <h3>Explore members</h3>
                  <p>Select a member to view their profile here.</p>
                </div>

                <div className="filter-row">
                  {['All', ...members.map((m) => m.name)].map((name) => (
                    <button
                      key={name}
                      className={member === name ? 'filter active-filter' : 'filter'}
                      onClick={() => setMember(name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>

                <div className="weverse-member-preview">
                  {member === 'All' ? (
                    <>
                      <div className="weverse-member-avatar-row">
                        {members.map(person => (
                          <button
                            key={person.name}
                            onClick={() => setMember(person.name)}
                            title={person.name}
                          >
                            <img src={photos[person.file]} alt={person.name} />
                          </button>
                        ))}
                      </div>
                      <h3>All Hearts2Hearts members</h3>
                      <p>Choose a member above to see their profile.</p>
                    </>
                  ) : (
                    <>
                      <img
                        className="weverse-member-photo"
                        src={photos[members.find(m => m.name === member)?.file]}
                        alt={member}
                      />
                      <div>
                        <span className="weverse-eyebrow">HEARTS2HEARTS</span>
                        <h3>{member}</h3>
                        <p>Visit the official community to see the latest member updates.</p>
                        <a
                          href="https://weverse.io/hearts2hearts/feed"
                          target="_blank"
                          rel="noreferrer"
                        >
                          Open official feed ↗
                        </a>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}

            {page === 'Wallpapers' && (
              <div className="empty-card">
                <span>▧</span>
                <h3>Wallpaper gallery</h3>
                <p>Your member wallpapers will appear here.</p>
              </div>
            )}

            {page === 'YouTube' && (
              <div className="youtube-page">
                <div className="youtube-heading">
                  <div>
                    <h2>Hearts2Hearts on YouTube</h2>
                    <p>Official videos and Shorts</p>
                  </div>
                  <a
                    href="https://www.youtube.com/@hearts2hearts.official"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Official channel ↗
                  </a>
                </div>

                <div className="youtube-tabs">
                  <button
                    className={youtubeTab === 'Videos' ? 'active' : ''}
                    onClick={() => {
                      setYoutubeTab('Videos')
                      setSelectedVideo(null)
                    }}
                  >
                    Videos
                  </button>
                  <button
                    className={youtubeTab === 'Shorts' ? 'active' : ''}
                    onClick={() => {
                      setYoutubeTab('Shorts')
                      setSelectedVideo(null)
                    }}
                  >
                    Shorts
                  </button>
                </div>

                {selectedVideo && (
                  <div className="youtube-player">
                    <button
                      className="youtube-back"
                      onClick={() => setSelectedVideo(null)}
                    >
                      ← Back to {youtubeTab}
                    </button>

                    <div className="youtube-player-frame">
                      <iframe
                        src={`https://www.youtube-nocookie.com/embed/${selectedVideo.id}?autoplay=1&rel=0`}
                        title={selectedVideo.snippet.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                        referrerPolicy="strict-origin-when-cross-origin"
                        allowFullScreen
                      />
                    </div>

                    <h3>{selectedVideo.snippet.title}</h3>
                    <a
                      href={`https://www.youtube.com/watch?v=${selectedVideo.id}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Open on YouTube ↗
                    </a>
                  </div>
                )}

                {youtubeError && (
                  <div className="youtube-message">
                    <p>{youtubeError}</p>
                    <button onClick={() => loadVideos()}>Try again</button>
                  </div>
                )}

                {!selectedVideo && (
                  <>
                    <div className="youtube-grid">
                      {videos.filter(video => {
                        const duration = video.contentDetails?.duration || ''
                        const match = duration.match(
                          /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
                        )
                        const seconds = match
                          ? Number(match[1] || 0) * 3600 +
                            Number(match[2] || 0) * 60 +
                            Number(match[3] || 0)
                          : 0

                        return youtubeTab === 'Shorts'
                          ? seconds > 0 && seconds <= 180
                          : seconds > 180
                      }).map(video => {
                        const id = video.id
                        const snippet = video.snippet
                        const stats = video.statistics || {}
                        const duration = video.contentDetails?.duration || ''
                        const match = duration.match(
                          /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/
                        )
                        const seconds = match
                          ? Number(match[1] || 0) * 3600 +
                            Number(match[2] || 0) * 60 +
                            Number(match[3] || 0)
                          : 0

                        const durationText = seconds
                          ? [
                              Math.floor(seconds / 3600),
                              Math.floor((seconds % 3600) / 60),
                              seconds % 60
                            ].filter((value, index) => value > 0 || index === 2)
                             .map(value => String(value).padStart(2, '0'))
                             .join(':')
                          : ''

                        return (
                          <article className="youtube-video" key={id}>
                            <button
                              className="youtube-thumbnail"
                              onClick={() => setSelectedVideo(video)}
                              aria-label={`Play ${snippet.title}`}
                            >
                              <img
                                src={
                                  snippet.thumbnails?.high?.url ||
                                  snippet.thumbnails?.medium?.url ||
                                  snippet.thumbnails?.default?.url
                                }
                                alt=""
                                loading="lazy"
                              />
                              {durationText && <span>{durationText}</span>}
                              <span className="youtube-play-icon">▶</span>
                            </button>

                            <div className="youtube-video-info">
                              <h3>{snippet.title}</h3>
                              <p>
                                {new Date(snippet.publishedAt).toLocaleDateString(
                                  undefined,
                                  { year: 'numeric', month: 'short', day: 'numeric' }
                                )}
                              </p>
                              <p>
                                {stats.viewCount
                                  ? `${Number(stats.viewCount).toLocaleString()} views`
                                  : 'Views unavailable'}
                              </p>
                              <button
                                className="youtube-watch"
                                onClick={() => setSelectedVideo(video)}
                              >
                                ▶ Watch in app
                              </button>
                            </div>
                          </article>
                        )
                      })}
                    </div>

                    {youtubeLoading && (
                      <p className="youtube-status">Loading uploads...</p>
                    )}

                    {!youtubeLoading && !youtubeError &&
                      videos.filter(video => {
                        const match = (video.contentDetails?.duration || '')
                          .match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)
                        const seconds = match
                          ? Number(match[1] || 0) * 3600 +
                            Number(match[2] || 0) * 60 +
                            Number(match[3] || 0)
                          : 0
                        return youtubeTab === 'Shorts'
                          ? seconds > 0 && seconds <= 180
                          : seconds > 180
                      }).length === 0 && (
                        <p className="youtube-status">
                          No {youtubeTab.toLowerCase()} found in the loaded uploads.
                        </p>
                    )}

                    {nextPageToken && !youtubeLoading && (
                      <button
                        className="youtube-load-more"
                        onClick={() => loadVideos(nextPageToken)}
                      >
                        Load older uploads
                      </button>
                    )}
                  </>
                )}
              </div>
            )}

            {page === 'Music' && (
              <div className="music-page">
                <div className="music-hero">
                  <span className="music-eyebrow">HEARTS2HEARTS MUSIC</span>
                  <h2>Every era, <br />one place.</h2>
                  <p>Explore releases, comeback moments, and fan-made member mixes.</p>
                </div>

                <div className="music-tabs">
                  {['Discography', 'Comebacks', 'Member Mixes', 'H2H Radio'].map(tab => (
                    <button
                      key={tab}
                      className={musicTab === tab ? 'active' : ''}
                      onClick={() => setMusicTab(tab)}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                {musicTab === 'H2H Radio' && <div className="feature-panel"><p className="eyebrow">H2H RADIO</p><h2>Pick your listening mood</h2><p className="feature-muted">Fan-curated links to official Hearts2Hearts tracks. Spotify opens the track search; playback stays in Spotify.</p><div className="answer-row">{['All','Bright','Soft','Energy','Chill'].map(m=><button className={`answer-button ${radioMood===m?'selected':''}`} key={m} onClick={()=>setRadioMood(m)}>{m}</button>)}</div><div className="radio-track-list">{radioTracks.filter(t=>radioMood==='All'||t.mood===radioMood).map(t=><div className="radio-track" key={t.title}><span>♫</span><div><strong>{t.title}</strong><small>{t.mood} mix</small></div><a href={t.link} target="_blank" rel="noreferrer">Listen ↗</a></div>)}</div></div>}

                {musicTab === 'Discography' && (
                  <div className="music-section">
                    <div className="music-section-title">
                      <div>
                        <h3>Discography</h3>
                        <p>Official releases and tracklists</p>
                      </div>
                      <span>2025 — 2026</span>
                    </div>

                    {musicReleases.map((release) => (
                      <article className="music-release" key={release.title}>
                        <img
                          className="music-cover music-cover-image"
                          src={release.cover}
                          alt={`${release.title} cover`}
                          loading="lazy"
                        />
                        <div className="music-release-info">
                          <span className="music-release-type">{release.type}</span>
                          <h4>{release.title}</h4>
                          <p>{release.date}</p>
                          <button
                            className="music-track-toggle"
                            onClick={() => setExpandedAlbum(
                              expandedAlbum === release.title ? '' : release.title
                            )}
                          >
                            {expandedAlbum === release.title ? 'Hide tracks' : `${release.tracks.length} track${release.tracks.length === 1 ? '' : 's'} · View tracklist`}
                          </button>
                          {expandedAlbum === release.title && (
                            <ol className="music-tracklist">
                              {release.tracks.map((track, index) => (
                                <li key={track}>
                                  <span>{String(index + 1).padStart(2, '0')}</span>
                                  {track}
                                </li>
                              ))}
                            </ol>
                          )}
                          <div className="music-actions">
                            <a
                              href={`https://open.spotify.com/search/${encodeURIComponent('Hearts2Hearts ' + release.title)}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              Spotify ↗
                            </a>
                            <a
                              href={`https://www.youtube.com/results?search_query=${encodeURIComponent('Hearts2Hearts ' + release.title + ' official')}`}
                              target="_blank"
                              rel="noreferrer"
                            >
                              YouTube ↗
                            </a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}

                {musicTab === 'Comebacks' && (
                  <div className="music-section">
                    <div className="music-section-title">
                      <div>
                        <h3>Comeback timeline</h3>
                        <p>Release updates and music moments</p>
                      </div>
                    </div>

                    <article className="comeback-card">
                      <span className="comeback-label">LATEST RELEASE</span>
                      <h3>Next Chapter</h3>
                      <p>Digital single · October 16, 2026</p>
                      <a href="https://www.youtube.com/results?search_query=Hearts2Hearts+Next+Chapter+MV"
                        target="_blank" rel="noreferrer">Watch official videos ↗</a>
                    </article>

                    {[
                      ['ICONIC HEART', 'October 2026', 'Japanese single and Korean version'],
                      ['Moonride', 'September 2026', 'Special collaboration single'],
                      ['Lemon Tang', 'June 2026', '2nd mini album'],
                      ['RUDE!', 'February 2026', 'Digital single'],
                      ['FOCUS', 'October 2025', '1st mini album'],
                      ['The Chase', 'February 2025', 'Debut single album']
                    ].map(([title, date, description]) => (
                      <div className="comeback-row" key={title}>
                        <span className="comeback-dot" />
                        <div>
                          <strong>{title}</strong>
                          <p>{date} · {description}</p>
                        </div>
                      </div>
                    ))}

                    <div className="comeback-note">
                      <strong>What's next?</strong>
                      <p>SM Entertainment has indicated a new Hearts2Hearts mini album is planned for Q1 2027. No exact release date or title has been announced.</p>
                      <a href="https://www.smentertainment.com/" target="_blank" rel="noreferrer">SM Entertainment ↗</a>
                    </div>
                  </div>
                )}

                {musicTab === 'Member Mixes' && (
                  <div className="music-section">
                    <div className="music-section-title">
                      <div>
                        <h3>Member Mixes</h3>
                        <p>Fan-made collections inspired by each member</p>
                      </div>
                    </div>
                    <p className="music-fan-note">
                      These are unofficial fan-made mixes, not playlists selected or endorsed by the members.
                    </p>
                    <div className="member-mix-grid">
                      {members.map((person, index) => (
                        <a
                          className="member-mix-card"
                          key={person.name}
                          href={`https://open.spotify.com/search/${encodeURIComponent('Hearts2Hearts ' + ['The Chase FOCUS', 'Pretty Please STYLE', 'Lemon Tang Baby Steps', 'Moonride Blue Moon', 'RUDE! Apple Pie', 'STYLE Butterflies', 'FOCUS heart emoji', 'Next Chapter Secret Recipe'][index])}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img src={photos[person.file]} alt={person.name} />
                          <div>
                            <strong>{person.name}</strong>
                            <span>Fan-made mix</span>
                            <small>Explore on Spotify ↗</small>
                          </div>
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {page === 'Schedule' && (
              <div className="empty-card">
                <span>▦</span><h3>Coming up</h3>
                <p>Events and announcements will be collected here.</p>
              </div>
            )}

            {page === 'Schedule & Awards' && (
              <div className="feature-stack">
                <article className="feature-panel"><p className="eyebrow">AWARD RECORD</p><h2>Hearts2Hearts awards</h2><p className="feature-muted">Wins listed separately from nominations. This starter list is based on published winners records and should be checked when new ceremonies finish.</p>
                  {awards.map((item, index) => <div className="award-row" key={`${item.ceremony}-${item.award}`}><span className="award-year">{item.year}</span><div><strong>{item.award}</strong><small>{item.ceremony}</small></div><span className="award-won">Won</span></div>)}
                  <p className="feature-source">Sources: <a href="https://www.asiaartistawards.com/en/winners/2026" target="_blank" rel="noreferrer">2026 Asia Artist Awards winners</a> · <a href="https://cjenm.com/en/news/2025-mama-awards-demonstrates-musics-power-to-heal-and-unite-in-moving-two-nights-performances/" target="_blank" rel="noreferrer">2025 MAMA official results</a>. More historical wins can be added after checking each ceremony’s official archive.</p>
                </article>
                <article className="feature-panel"><p className="eyebrow">ERA TIMELINE</p><h2>From debut to now</h2>{musicReleases.slice().reverse().map(release => <div className="timeline-row" key={release.title}><span>{release.date}</span><div><strong>{release.title}</strong><small>{release.type}</small></div></div>)}</article>
              </div>
            )}

            {page === 'Media' && <div className="feature-grid">{[['Wallpapers','▧','Member backgrounds'],['YouTube','▷','Official videos and Shorts'],['Weverse','♡','Official community']].map(([name,icon,desc])=><button className="feature-tile" key={name} onClick={()=>navigate(name)}><span>{icon}</span><strong>{name}</strong><small>{desc}</small><b>Open →</b></button>)}</div>}

            {page === 'Playground' && <Arcade />}

            

            {page === 'Collection' && <div className="feature-stack">
              <article className="feature-panel"><p className="eyebrow">PHOTOCARD SIMULATOR</p><h2>Open a fan-made pack</h2><p className="feature-muted">Virtual fan-made cards only. Duplicates are counted automatically; rarity is for fun.</p><button className="feature-action" onClick={openPack}>Open pack ✦</button><div className="collection-stats"><span>Total cards: <b>{collectedCards.length}</b></span><span>Unique members: <b>{new Set(collectedCards.map(c=>c.name)).size}/8</b></span></div><div className="collection-grid">{collectedCards.slice().reverse().map(card=><div className={`virtual-card rarity-${card.rarity.toLowerCase()}`} key={card.id}><img src={photos[card.file]} alt={card.name}/><strong>{card.name}</strong><small>{card.rarity} · {card.design}</small><small>Copies: {ownedCount(card.name)}</small></div>)}</div><button className="feature-action secondary-action" onClick={()=>{if(confirm('Clear your virtual photocard collection?'))setCollectedCards([])}}>Clear collection</button></article>
              <article className="feature-panel"><p className="eyebrow">ALBUM COLLECTION</p><h2>Complete your discography shelf</h2><p className="feature-muted">Mark releases as collected to earn completion badges. Progress is saved on this device.</p><div className="collection-stats"><span>Collected: <b>{ownedAlbums.length}/{musicReleases.length}</b></span><span>Progress: <b>{Math.round(ownedAlbums.length/musicReleases.length*100)}%</b></span></div><div className="progress-track"><div className="progress-fill" style={{width:`${ownedAlbums.length/musicReleases.length*100}%`}}/></div><div className="album-shelf">{musicReleases.map(release=><button className={`shelf-album ${ownedAlbums.includes(release.title)?'album-owned':''}`} key={release.title} onClick={()=>setOwnedAlbums(old=>old.includes(release.title)?old.filter(t=>t!==release.title):[...old,release.title])}>{release.cover&&<img src={release.cover} alt=""/>}<strong>{release.title}</strong><small>{release.type}</small><small>{ownedAlbums.includes(release.title)?'✓ Collected':'＋ Mark collected'}</small></button>)}</div>{ownedAlbums.length===musicReleases.length&&<p className="success-note">🏆 Discography completion badge unlocked!</p>}</article>
              <article className="feature-panel"><p className="eyebrow">COLLECTION SHOWCASE</p><h2>Your fan shelf</h2><p className="feature-muted">A quick display of your virtual cards and collected releases, saved on this device.</p><div className="answer-row">{['All','Cards','Albums'].map(t=><button key={t} className={`answer-button ${showcaseTab===t?'selected':''}`} onClick={()=>setShowcaseTab(t)}>{t}</button>)}</div>{showcaseTab!=='Albums'&&<div className="collection-grid">{collectedCards.slice(-8).reverse().map(card=><div className={`virtual-card rarity-${card.rarity.toLowerCase()}`} key={card.id}><img src={photos[card.file]} alt={card.name}/><strong>{card.name}</strong><small>{card.rarity}</small></div>)}</div>}{showcaseTab!=='Cards'&&<div className="album-shelf">{musicReleases.filter(r=>ownedAlbums.includes(r.title)).map(r=><div className="shelf-album" key={r.title}>{r.cover&&<img src={r.cover} alt=""/>}<strong>{r.title}</strong><small>Collected</small></div>)}</div>}{collectedCards.length===0&&ownedAlbums.length===0&&<p className="feature-muted">Your showcase is empty. Open a virtual pack or collect an album to begin.</p>}</article>
            <article className="feature-panel"><p className="eyebrow">FAN MUSEUM</p><h2>Explore the eras</h2><div className="answer-row">{Object.keys(museumEntries).map(era=><button key={era} className={`answer-button ${museumEra===era?'selected':''}`} onClick={()=>setMuseumEra(era)}>{era}</button>)}</div><div className="museum-display"><p className="eyebrow">{museumEntries[museumEra].date}</p><h3>{museumEntries[museumEra].title}</h3><p>{museumEntries[museumEra].text}</p><div className="museum-release-list">{musicReleases.filter(r=>museumEntries[museumEra].releases.includes(r.title)).map(r=><div key={r.title}>{r.cover&&<img src={r.cover} alt=""/>}<span><b>{r.title}</b><small>{r.type} · {r.date}</small></span></div>)}</div></div></article>
            </div>}
          </section>
        )}
      </main>

      <footer className="bottom-bar">
        <button
          className={page === 'Home' ? 'bottom-item selected' : 'bottom-item'}
          onClick={() => navigate('Home')}
        >
          <span>⌂</span>
          <small>Home</small>
        </button>

        <button
          className={page === 'YouTube' ? 'bottom-item selected' : 'bottom-item'}
          onClick={() => navigate('YouTube')}
        >
          <span>▷</span>
          <small>Videos</small>
        </button>

        <button
          className="bottom-center"
          onClick={() => navigate('Members')}
        >
          ✦
        </button>

        <button
          className={page === 'Music' ? 'bottom-item selected' : 'bottom-item'}
          onClick={() => navigate('Music')}
        >
          <span>♫</span>
          <small>Music</small>
        </button>

        <button
          className={page === 'Schedule' ? 'bottom-item selected' : 'bottom-item'}
          onClick={() => navigate('Schedule')}
        >
          <span>▦</span>
          <small>Schedule</small>
        </button>
      </footer>
    </div>
  )
}

export default App

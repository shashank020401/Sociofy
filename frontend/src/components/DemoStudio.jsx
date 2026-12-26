import { useState } from 'react'
import { FiHeart, FiPlay, FiPause, FiSend, FiCheck, FiZap } from 'react-icons/fi'
import './demo-studio.css'

const creators = [
  { name: 'Maya Chen', topic: 'Digital art', initials: 'MC', color: 'violet' },
  { name: 'Arjun Rao', topic: 'Street photography', initials: 'AR', color: 'teal' },
  { name: 'Sofia Reyes', topic: 'Music & culture', initials: 'SR', color: 'rose' }
]
const ideas = [
  { title: 'Weekend moments', caption: 'A little weekend recap ✨', type: 'post' },
  { title: 'Behind the scenes', caption: 'A peek behind the scenes', type: 'story' },
  { title: 'Quick highlights', caption: 'My favorite moments in 15 seconds', type: 'loop' }
]
const activity = [
  'Maya liked your photo', 'Arjun started following you', 'Sofia commented on your post'
]

export default function DemoStudio({ kind, onIdea }) {
  const [following, setFollowing] = useState([])
  const [liked, setLiked] = useState([])
  const [playing, setPlaying] = useState(false)
  const [selected, setSelected] = useState(0)
  const [messages, setMessages] = useState({})
  const [draft, setDraft] = useState('')
  const [read, setRead] = useState([])
  const [filter, setFilter] = useState('')
  const toggle = (list, set, id) => set(list.includes(id) ? list.filter(x => x !== id) : [...list, id])

  return <section className="demo-studio">
    <header><span className="demo-badge"><FiZap/> SAMPLE SPACE</span>
      <h2>{{ explore: 'Discover creators', create: 'Creative prompts', loops: 'Preview a loop', messages: 'Demo conversation', notifications: 'Sample activity' }[kind]}</h2>
      <p>Interactive examples. Changes here stay in this page.</p>
    </header>
    {kind === 'explore' && <>
      <input className="demo-input" aria-label="Filter sample creators" placeholder="Filter sample creators…" value={filter} onChange={e => setFilter(e.target.value)}/>
      <div className="demo-grid">{creators.filter(c => (c.name + c.topic).toLowerCase().includes(filter.toLowerCase())).map(c =>
        <article className="demo-tile" key={c.name}><div className={'demo-avatar ' + c.color}>{c.initials}</div>
          <strong>{c.name}</strong><small>{c.topic}</small>
          <button onClick={() => toggle(following, setFollowing, c.name)}>{following.includes(c.name) ? 'Following' : 'Follow sample'}</button>
        </article>)}</div>
    </>}
    {kind === 'create' && <div className="demo-grid">{ideas.map(idea => <article className="demo-tile" key={idea.title}>
      <strong>{idea.title}</strong><small>{idea.caption}</small><button onClick={() => onIdea?.(idea)}>Use prompt</button>
    </article>)}</div>}
    {kind === 'loops' && <div className="demo-loop">
      <div className={'demo-motion ' + (playing ? 'playing' : '')}><span>✦</span></div>
      <button onClick={() => setPlaying(!playing)}>{playing ? <FiPause/> : <FiPlay/>} {playing ? 'Pause animation' : 'Play animation'}</button>
      <button onClick={() => toggle(liked, setLiked, 'loop')}><FiHeart/> {liked.includes('loop') ? 'Liked' : 'Like sample'}</button>
    </div>}
    {kind === 'messages' && <div className="demo-chat">
      <div className="demo-chat-tabs">{creators.map((c, i) => <button key={c.name} className={selected === i ? 'selected' : ''} onClick={() => setSelected(i)}>{c.name.split(' ')[0]}</button>)}</div>
      <div className="demo-bubbles"><p>{creators[selected].name.split(' ')[0]} · Hey! How’s your day going?</p>
        {(messages[selected] || []).map((m, i) => <p className="mine" key={i}>{m}</p>)}</div>
      <form onSubmit={e => { e.preventDefault(); if (!draft.trim()) return; setMessages({ ...messages, [selected]: [...(messages[selected] || []), draft.trim()] }); setDraft('') }}>
        <input className="demo-input" placeholder="Try a demo message…" value={draft} onChange={e => setDraft(e.target.value)} aria-label="Demo message"/>
        <button aria-label="Send demo message"><FiSend/></button>
      </form>
    </div>}
    {kind === 'notifications' && <div className="demo-activity">{activity.map((text, i) => <button key={text} onClick={() => toggle(read, setRead, i)}>
      <span>{text}<small>{read.includes(i) ? 'Read' : 'Unread'}</small></span>{read.includes(i) ? <FiCheck/> : <i/>}
    </button>)}</div>}
  </section>
}

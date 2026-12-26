import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import LoopCard from '../components/LoopCard'
import FeatureHeader from '../components/FeatureHeader'
import DemoStudio from '../components/DemoStudio'

export default function Loops() {
  const { loopData } = useSelector(s => s.loop)
  const navigate = useNavigate()
  return <main className="feature-page"><FeatureHeader title="Loops" subtitle="Watch and share short videos."/>
    <div className="feature-stack">
      <section className="feature-real"><h2>Community loops</h2>
        {loopData?.length ? <div className="loop-feed">{loopData.filter(l => l.author).map(l => <LoopCard key={l._id} loop={l}/>)}</div> :
          <p className="feature-subtitle">No loops yet.</p>}
        <button className="demo-browse-button" onClick={() => navigate('/upload')}>Create a reel</button>
      </section><DemoStudio kind="loops"/>
    </div>
  </main>
}

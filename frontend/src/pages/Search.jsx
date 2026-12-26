import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { FiSearch } from 'react-icons/fi'
import { serverUrl } from '../App'
import FeatureHeader from '../components/FeatureHeader'
import DemoStudio from '../components/DemoStudio'
import dp from '../assets/dp.webp'

export default function Search() {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    if (!query.trim()) { setResults([]); setError(''); return () => controller.abort() }
    const timer = setTimeout(() => {
      axios.get(serverUrl + '/api/user/search', { params: { keyWord: query.trim() }, withCredentials: true, signal: controller.signal })
        .then(r => { setResults(r.data); setError('') })
        .catch(e => { if (!axios.isCancel(e)) setError('Search could not be completed.') })
    }, 300)
    return () => { clearTimeout(timer); controller.abort() }
  }, [query])
  return <main className="feature-page"><FeatureHeader title="Explore" subtitle="Find people in your community."/>
    <div className="feature-stack">
      <section className="feature-real"><label className="feature-search"><FiSearch/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search people…" /></label>
        {error && <p role="alert">{error}</p>}
        {query && !error && results.length === 0 && <p className="feature-subtitle">No matching people yet.</p>}
        {results.map(u => <button className="feature-row" key={u._id} onClick={() => navigate('/profile/' + u.userName)}>
          <img src={u.profileImage || dp} alt=""/><span><strong>{u.userName}</strong><small>{u.name}</small></span></button>)}
      </section>
      <DemoStudio kind="explore"/>
    </div>
  </main>
}

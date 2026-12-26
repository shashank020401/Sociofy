import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom'
import { FiArrowLeft, FiLogOut, FiEdit3, FiMessageCircle, FiGrid, FiBookmark, FiImage, FiUsers, FiX } from 'react-icons/fi'
import axios from 'axios'
import { serverUrl } from '../App'
import { setProfileData, setUserData } from '../redux/userSlice'
import { setSelectedUser } from '../redux/messageSlice'
import FollowButton from '../components/FollowButton'
import Post from '../components/Post'
import Nav from '../components/Nav'
import dp from '../assets/dp.webp'
import './profile.css'

const OrbitScene = lazy(() => import('../components/OrbitScene'))

function Profile() {
  const { userName } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { profileData: profile, userData } = useSelector(s => s.user)
  const { postData } = useSelector(s => s.post)
  const [tab, setTab] = useState('posts')
  const [people, setPeople] = useState(null)
  const [error, setError] = useState('')
  const dialog = useRef(null)
  const current = profile?.userName === userName ? profile : null
  const own = current?._id === userData?._id

  useEffect(() => {
    let cancelled = false
    setTab('posts')
    setError('')
    axios.get(serverUrl + '/api/user/getProfile/' + encodeURIComponent(userName), { withCredentials: true })
      .then(res => { if (!cancelled) dispatch(setProfileData(res.data)) })
      .catch(() => { if (!cancelled) setError('Could not load this profile.') })
    return () => { cancelled = true }
  }, [userName, dispatch])

  useEffect(() => {
    if (people && !dialog.current.open) dialog.current.showModal()
    else if (!people && dialog.current.open) dialog.current.close()
  }, [people])

  async function logout() {
    try {
      await axios.get(serverUrl + '/api/auth/signout', { withCredentials: true })
      dispatch(setUserData(null))
    } catch { setError('Could not log out. Please try again.') }
  }

  async function refreshProfile() {
    try {
      const res = await axios.get(serverUrl + '/api/user/getProfile/' + encodeURIComponent(userName), { withCredentials: true })
      dispatch(setProfileData(res.data))
    } catch { setError('Could not refresh this profile.') }
  }

  const posts = (postData || []).filter(p => tab === 'saved'
    ? userData?.saved?.includes(p._id)
    : p.author?._id === current?._id)

  return <main className="profile-page">
    <div className="profile-topbar">
      <button className="profile-icon" onClick={() => navigate('/')} aria-label="Back to home"><FiArrowLeft size={21}/></button>
      <span>Profile</span>
      {own ? <button className="profile-icon" onClick={logout} aria-label="Log out" title="Log out"><FiLogOut size={20}/></button> : <span className="profile-top-spacer"/>}
    </div>
    {error && <p className="profile-alert" role="alert">{error}</p>}
    {!current ? <p className="profile-loading">{error ? 'Return home to continue.' : 'Loading profile…'}</p> : <>
      <section className="profile-cover">
        <div className="profile-cover-grid" aria-hidden="true"/>
        <Suspense fallback={null}><OrbitScene/></Suspense>
        <div className="profile-identity">
          <div className="profile-avatar"><img src={current.profileImage || dp} alt={current.name}/></div>
          <div className="profile-name">
            <span className="profile-kicker">SOCIOFY MEMBER</span>
            <h1>{current.name}</h1>
            <p>@{current.userName}</p>
          </div>
        </div>
      </section>
      <section className="profile-details">
        <div className="profile-actions">
          {own ? <button className="profile-primary" onClick={() => navigate('/editprofile')}><FiEdit3/> Edit profile</button> : <>
            <FollowButton targetUserId={current._id} tailwind="profile-primary" onFollowChange={refreshProfile}/>
            <button className="profile-secondary" onClick={() => { dispatch(setSelectedUser(current)); navigate('/messageArea') }}><FiMessageCircle/> Message</button>
          </>}
        </div>
        <div className="profile-bio">
          <strong>{current.profession || 'New member'}</strong>
          {current.bio && <p>{current.bio}</p>}
        </div>
        <div className="profile-stats">
          <button onClick={() => setTab('posts')}><FiGrid/><strong>{current.posts?.length || 0}</strong><span>Posts</span></button>
          <button onClick={() => setPeople('followers')}><FiUsers/><strong>{current.followers?.length || 0}</strong><span>Followers</span></button>
          <button onClick={() => setPeople('following')}><FiUsers/><strong>{current.following?.length || 0}</strong><span>Following</span></button>
        </div>
      </section>
      <section className="profile-library">
        <div className="profile-library-head">
          <h2>Collection</h2>
          <div className="profile-tabs" aria-label="Collection view">
            <button className={tab === 'posts' ? 'selected' : ''} aria-pressed={tab === 'posts'} onClick={() => setTab('posts')}><FiGrid/> Posts</button>
            {own && <button className={tab === 'saved' ? 'selected' : ''} aria-pressed={tab === 'saved'} onClick={() => setTab('saved')}><FiBookmark/> Saved</button>}
          </div>
        </div>
        {posts.length ? <div className="profile-posts">{posts.map(p => <Post key={p._id} post={p}/>)}</div> :
          <div className="profile-empty">
            <div className="empty-art" aria-hidden="true">{tab === 'saved' ? <FiBookmark/> : <FiImage/>}</div>
            <h3>{tab === 'saved' ? 'Nothing saved yet' : 'No posts yet'}</h3>
            <p>{tab === 'saved' ? 'Save a post from your feed and it will appear here.' : own ? 'Share your first moment with the community.' : 'Their shared moments will appear here.'}</p>
            {own && <button className="profile-primary" onClick={() => navigate(tab === 'saved' ? '/' : '/upload')}>{tab === 'saved' ? 'Explore feed' : 'Create a post'}</button>}
          </div>}
      </section>
      <Nav/>
    </>}
    <dialog ref={dialog} className="profile-dialog" onClose={() => setPeople(null)} onClick={e => { if (e.target === e.currentTarget) setPeople(null) }}>
      <div className="profile-dialog-head"><h2>{people === 'followers' ? 'Followers' : 'Following'}</h2>
        <button className="profile-icon" onClick={() => setPeople(null)} aria-label="Close"><FiX/></button>
      </div>
      {(current?.[people] || []).length ? current[people].map(person => <button className="profile-person" key={person._id}
        onClick={() => { setPeople(null); navigate('/profile/' + person.userName) }}>
        <img src={person.profileImage || dp} alt=""/><span><strong>{person.userName}</strong><small>{person.name}</small></span>
      </button>) : <p className="profile-dialog-empty">No connections to show yet.</p>}
    </dialog>
  </main>
}
export default Profile

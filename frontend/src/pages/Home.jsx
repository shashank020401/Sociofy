import { lazy, Suspense, useState } from 'react'
const OrbitScene = lazy(() => import('../components/OrbitScene'))
import { useDispatch, useSelector } from 'react-redux'
import { NavLink, useNavigate } from 'react-router-dom'
import { FiHome, FiSearch, FiPlusSquare, FiVideo, FiMessageCircle, FiBell, FiUser, FiLogOut, FiArrowUpRight, FiCompass } from 'react-icons/fi'
import axios from 'axios'
import { serverUrl } from '../App'
import { setUserData } from '../redux/userSlice'
import StoryDp from '../components/StoryDp'
import Post from '../components/Post'
import FollowButton from '../components/FollowButton'
import dp from '../assets/dp.webp'
import logo from '../assets/logo.png'
import ConnectionStatus from '../components/ConnectionStatus'

function Home() {
  const { userData, suggestedUsers, notificationData } = useSelector(s => s.user)
  const { postData } = useSelector(s => s.post)
  const { storyList, currentUserStory } = useSelector(s => s.story)
  const { prevChatUsers } = useSelector(s => s.message)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const [logoutError, setLogoutError] = useState(false)
  if (!userData) return null
  const links = [
    ['Home', '/', FiHome, 'Your community feed'], ['Explore', '/search', FiSearch, 'Discover people'],
    ['Create', '/upload', FiPlusSquare, 'Share a moment'], ['Loops', '/loops', FiVideo, 'Watch short videos'],
    ['Messages', '/messages', FiMessageCircle, 'Your conversations'], ['Notifications', '/notifications', FiBell, 'Recent activity'],
    ['Profile', '/profile/' + userData.userName, FiUser, 'Your personal space']
  ]
  async function logout() {
    try {
      await axios.get(serverUrl + '/api/auth/signout', { withCredentials: true })
      dispatch(setUserData(null))
    } catch { setLogoutError(true) }
  }
  return <div className="social-shell">
    <aside className="social-sidebar glass-panel">
      <div className="brand-lockup"><div className="brand-logo"><img src={logo} alt="Sociofy"/></div><small>SOCIAL SPACE</small></div>
      <div className="sidebar-label">YOUR SPACE</div>
      <nav className="side-links" aria-label="Main navigation">
        {links.map(([label, path, Icon, description]) => <NavLink key={path} to={path} end={path === '/'}>
          <span className="side-icon"><Icon size={20}/></span>
          <span className="side-link-copy"><strong>{label}</strong><small>{description}</small></span>
          {label === 'Notifications' && notificationData?.some(n => !n.isRead) && <i className="unread-dot" aria-label="Unread notifications"/>}
        </NavLink>)}
      </nav>
      <ConnectionStatus/>
      <div className="sidebar-account">
        <img src={userData.profileImage || dp} alt="" />
        <div><strong>{userData.name}</strong><small>@{userData.userName}</small></div>
        <button onClick={logout} aria-label="Log out" title="Log out"><FiLogOut size={19}/></button>
      </div>
      {logoutError && <p role="alert">Could not log out. Try again.</p>}
    </aside>
    <main className="social-main">
      <header className="welcome-panel">
        <Suspense fallback={<div className="welcome-orb orb-one"/>}><OrbitScene/></Suspense>
        <div className="welcome-content"><span className="eyebrow"><FiCompass/> YOUR COMMUNITY</span>
          <h1>Hey, {userData.name?.split(' ')[0] || userData.userName} <span>✦</span></h1>
          <p>Discover moments from your community.</p>
          <button className="create-action" onClick={() => navigate('/upload')}><FiPlusSquare/> Create a post</button>
        </div>
      </header>
      <section className="stories-panel glass-panel">
        <div className="section-heading"><h2>Stories</h2><span>24 hours</span></div>
        <div className="story-strip">
          <StoryDp userName="Your Story" ProfileImage={userData.profileImage} story={currentUserStory}/>
          {storyList?.filter(s => s.author && s.author._id !== userData._id).map(s => <StoryDp key={s._id} userName={s.author.userName} ProfileImage={s.author.profileImage} story={s}/>)}
        </div>
      </section>
      <div className="section-heading feed-heading"><h2>Community feed</h2><span>Latest posts</span></div>
      <div className="social-posts">
        {postData?.filter(p => p.author).map(p => <Post key={p._id} post={p}/>)}
        {postData?.length === 0 && <div className="empty-panel glass-panel">Your feed is quiet. Create a post to get started.</div>}
      </div>
    </main>
    <aside className="social-right">
      <section className="glass-panel discovery-panel">
        <div className="section-heading"><h2>Discover people</h2><FiCompass/></div>
        <p className="muted-copy">Find your next connection.</p>
        {suggestedUsers?.slice(0, 5).map(u => <div className="person-row" key={u._id}>
          <button className="person-profile" onClick={() => navigate('/profile/' + u.userName)}><img src={u.profileImage || dp} alt=""/><span><strong>{u.userName}</strong><small>{u.name}</small></span></button>
          <FollowButton targetUserId={u._id} tailwind="follow-pill"/>
        </div>)}
        {!suggestedUsers?.length && <p className="muted-copy">New connections will appear here.</p>}
      </section>
      <section className="glass-panel discovery-panel">
        <div className="section-heading"><h2>Messages</h2><button className="icon-link" onClick={() => navigate('/messages')} aria-label="Open messages"><FiArrowUpRight/></button></div>
        {prevChatUsers?.slice(0, 4).map(u => <button className="person-profile chat-preview" key={u._id} onClick={() => navigate('/messages')}><img src={u.profileImage || dp} alt=""/><span><strong>{u.userName}</strong><small>Open chats</small></span></button>)}
        {!prevChatUsers?.length && <p className="muted-copy">Your conversations will show up here.</p>}
        <button className="follow-pill" onClick={() => navigate('/messages')}>View messages</button>
      </section>
    </aside>
    <nav className="mobile-social-nav" aria-label="Mobile navigation">
      {links.map(([label, path, Icon]) => <NavLink key={path} to={path} end={path === '/'} aria-label={label}><Icon size={21}/></NavLink>)}
      <button onClick={logout} aria-label="Log out"><FiLogOut size={20}/></button>
    </nav>
  </div>
}
export default Home

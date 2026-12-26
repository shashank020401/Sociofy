import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { setSelectedUser } from '../redux/messageSlice'
import FeatureHeader from '../components/FeatureHeader'
import DemoStudio from '../components/DemoStudio'
import dp from '../assets/dp.webp'

export default function Messages() {
  const { prevChatUsers } = useSelector(s => s.message)
  const { onlineUsers } = useSelector(s => s.socket)
  const dispatch = useDispatch()
  const navigate = useNavigate()
  return <main className="feature-page"><FeatureHeader title="Messages" subtitle="Your conversations in one place."/>
    <div className="feature-stack"><section className="feature-real"><h2>Inbox</h2>
      {prevChatUsers?.length ? prevChatUsers.map(u => <button className="feature-row" key={u._id} onClick={() => {
        dispatch(setSelectedUser(u)); navigate('/messageArea')
      }}><img src={u.profileImage || dp} alt=""/><span><strong>{u.userName}</strong><small>{onlineUsers?.includes(u._id) ? 'Active now' : 'Conversation'}</small></span></button>) :
        <p className="feature-subtitle">No conversations yet. Visit a profile to send a message.</p>}
    </section><DemoStudio kind="messages"/></div>
  </main>
}

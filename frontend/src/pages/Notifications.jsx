import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { serverUrl } from '../App'
import { setNotificationData } from '../redux/userSlice'
import NotificationCard from '../components/NotificationCard'
import FeatureHeader from '../components/FeatureHeader'
import DemoStudio from '../components/DemoStudio'

export default function Notifications() {
  const { notificationData } = useSelector(s => s.user)
  const dispatch = useDispatch()
  const [error, setError] = useState('')
  async function markRead() {
    try {
      await axios.post(serverUrl + '/api/user/markAsRead', { notificationId: notificationData.map(n => n._id) }, { withCredentials: true })
      dispatch(setNotificationData(notificationData.map(n => ({ ...n, isRead: true }))))
      setError('')
    } catch { setError('Could not mark notifications as read.') }
  }
  return <main className="feature-page"><FeatureHeader title="Notifications" subtitle="Keep up with your activity."/>
    <div className="feature-stack"><section className="feature-real"><h2>Recent activity</h2>
      {notificationData?.some(n => !n.isRead) && <button className="demo-browse-button" onClick={markRead}>Mark all as read</button>}
      {error && <p role="alert">{error}</p>}
      {notificationData?.length ? notificationData.map(n => <NotificationCard key={n._id} noti={n}/>) : <p className="feature-subtitle">Your activity will appear here.</p>}
    </section><DemoStudio kind="notifications"/></div>
  </main>
}

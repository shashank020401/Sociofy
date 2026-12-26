import { NavLink } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { FiHome, FiSearch, FiPlusSquare, FiVideo, FiUser } from 'react-icons/fi'
import dp from '../assets/dp.webp'

function Nav() {
  const { userData } = useSelector(s => s.user)
  if (!userData) return null
  const links = [['Home','/',FiHome],['Explore','/search',FiSearch],['Create','/upload',FiPlusSquare],['Loops','/loops',FiVideo],['Profile','/profile/' + userData.userName,FiUser]]
  return <nav className="floating-dock" aria-label="Quick navigation">
    {links.map(([label,path,Icon]) => <NavLink key={path} to={path} end={path === '/'} aria-label={label} title={label}>
      {label === 'Profile' ? <img src={userData.profileImage || dp} alt=""/> : <Icon size={22}/>}
    </NavLink>)}
  </nav>
}
export default Nav

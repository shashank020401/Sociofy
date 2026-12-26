import { useNavigate } from 'react-router-dom'
import { FiArrowLeft } from 'react-icons/fi'
export default function FeatureHeader({ title, subtitle }) {
  const navigate = useNavigate()
  return <header className="feature-header"><button onClick={() => navigate('/')} aria-label="Back to home"><FiArrowLeft/></button>
    <div><h1>{title}</h1>{subtitle && <p className="feature-subtitle">{subtitle}</p>}</div></header>
}

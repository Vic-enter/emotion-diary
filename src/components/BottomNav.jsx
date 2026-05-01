import { useNavigate } from 'react-router-dom'
import styles from './BottomNav.module.css'

const TABS = [
  { id: 'home',     icon: '🏠', label: 'Inicio',  path: '/' },
  { id: 'settings', icon: '⚙️', label: 'Ajustes', path: '/settings' },
]

export default function BottomNav({ active }) {
  const navigate = useNavigate()
  return (
    <nav className={styles.nav}>
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`${styles.tab} ${active === tab.id ? styles.active : ''}`}
          onClick={() => navigate(tab.path)}
        >
          <span className={styles.icon}>{tab.icon}</span>
          <span className={styles.label}>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}

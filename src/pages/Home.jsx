import { useEffect, useState } from 'react'
import { useStore } from '../store'
import EntryCard from '../components/EntryCard'
import NewEntryModal from '../components/NewEntryModal'
import BottomNav from '../components/BottomNav'
import styles from './Home.module.css'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Home() {
  const { entries, fetchEntries, entriesLoading, user } = useStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [isRandomSample, setIsRandomSample] = useState(false)

  useEffect(() => {
    fetchEntries()
    // Abrir modal si viene de notificación
    const params = new URLSearchParams(window.location.search)
    if (params.get('modal') === 'new') {
      setIsRandomSample(params.get('source') === 'random')
      setModalOpen(true)
      window.history.replaceState({}, '', '/')
    }

    // Escuchar mensajes del SW
    const handleMessage = (e) => {
      if (e.data?.type === 'OPEN_ENTRY') {
        setIsRandomSample(e.data.url?.includes('source=random'))
        setModalOpen(true)
      }
    }
    navigator.serviceWorker?.addEventListener('message', handleMessage)
    return () => navigator.serviceWorker?.removeEventListener('message', handleMessage)
  }, [])

  // Agrupar entradas por fecha
  const grouped = entries.reduce((acc, entry) => {
    const key = format(new Date(entry.created_at), 'EEEE, d MMMM yyyy', { locale: es })
    if (!acc[key]) acc[key] = []
    acc[key].push(entry)
    return acc
  }, {})

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Buenos días'
    if (h < 20) return 'Buenas tardes'
    return 'Buenas noches'
  }

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className="container">
          <p className={styles.greeting}>{greeting()}</p>
          <h1 className={styles.title}>Diario de Emociones</h1>
          {entries.length > 0 && (
            <p className={styles.count}>{entries.length} registro{entries.length !== 1 ? 's' : ''}</p>
          )}
        </div>
      </header>

      {/* Content */}
      <main className={styles.main}>
        <div className="container">
          {entriesLoading ? (
            <div className={styles.loading}>
              <div className={styles.spinner} />
            </div>
          ) : entries.length === 0 ? (
            <div className={styles.empty + ' fade-up'}>
              <span className={styles.emptyIcon}>🌱</span>
              <p>Aún no hay registros.</p>
              <p>Toca el botón para añadir tu primera emoción.</p>
            </div>
          ) : (
            Object.entries(grouped).map(([date, dayEntries], i) => (
              <div key={date} className={styles.group} style={{ animationDelay: `${i * 0.05}s` }}>
                <h2 className={styles.dateHeader}>{date}</h2>
                {dayEntries.map(entry => (
                  <EntryCard key={entry.id} entry={entry} />
                ))}
              </div>
            ))
          )}
        </div>
      </main>

      {/* FAB */}
      <button
        className={styles.fab}
        onClick={() => { setIsRandomSample(false); setModalOpen(true) }}
        aria-label="Nueva entrada"
      >
        <span>+</span>
      </button>

      {/* Modal */}
      {modalOpen && (
        <NewEntryModal
          onClose={() => setModalOpen(false)}
          isRandomSample={isRandomSample}
        />
      )}

      <BottomNav active="home" />
    </div>
  )
}

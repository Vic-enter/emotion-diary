import { useState } from 'react'
import { getEmotion } from '../lib/emotions'
import { useStore } from '../store'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import styles from './EntryCard.module.css'

export default function EntryCard({ entry }) {
  const { deleteEntry } = useStore()
  const [expanded, setExpanded] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const emotion = getEmotion(entry.emotion)
  const time = format(new Date(entry.created_at), 'HH:mm', { locale: es })

  const fields = [
    { icon: '💭', label: 'Pensamiento', value: entry.thought },
    { icon: '🫀', label: 'Sensación corporal', value: entry.body_sensation },
    { icon: '🌍', label: 'Contexto', value: entry.context },
    { icon: '⚡', label: 'Impulso de acción', value: entry.action_impulse },
    { icon: '✅', label: 'Conducta definitiva', value: entry.final_behavior },
  ].filter(f => f.value)

  const handleDelete = async () => {
    await deleteEntry(entry.id)
  }

  return (
    <div
      className={`${styles.card} ${expanded ? styles.expanded : ''}`}
      style={{ borderLeftColor: emotion?.color }}
    >
      {/* Summary row */}
      <div className={styles.summary} onClick={() => setExpanded(e => !e)}>
        <div className={styles.emojiWrap} style={{ background: emotion?.bg }}>
          <span className={styles.emoji}>{emotion?.emoji}</span>
        </div>
        <div className={styles.info}>
          <div className={styles.emotionRow}>
            <span className={styles.emotionName}>{emotion?.label}</span>
            {entry.is_random_sample && <span className={styles.randomBadge}>🎲</span>}
            <span className={styles.intensity}>{entry.emotion_intensity}/10</span>
          </div>
          <span className={styles.time}>{time}</span>
        </div>
        <span className={styles.chevron}>{expanded ? '▲' : '▼'}</span>
      </div>

      {/* Expanded details */}
      {expanded && (
        <div className={styles.details}>
          {fields.length > 0 ? (
            fields.map(f => (
              <div key={f.label} className={styles.field}>
                <span className={styles.fieldIcon}>{f.icon}</span>
                <div>
                  <p className={styles.fieldLabel}>{f.label}</p>
                  <p className={styles.fieldValue}>{f.value}</p>
                </div>
              </div>
            ))
          ) : (
            <p className={styles.noDetails}>Sin detalles adicionales.</p>
          )}

          <div className={styles.actions}>
            {confirmDelete ? (
              <>
                <span className={styles.confirmText}>¿Eliminar este registro?</span>
                <button className={styles.deleteConfirm} onClick={handleDelete}>Sí, eliminar</button>
                <button className={styles.cancelBtn} onClick={() => setConfirmDelete(false)}>Cancelar</button>
              </>
            ) : (
              <button className={styles.deleteBtn} onClick={() => setConfirmDelete(true)}>
                🗑 Eliminar
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

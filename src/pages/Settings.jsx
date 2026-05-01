import { useState, useEffect } from 'react'
import { useStore } from '../store'
import { useNotifications } from '../hooks/useNotifications'
import BottomNav from '../components/BottomNav'
import { supabase } from '../lib/supabase'
import styles from './Settings.module.css'

export default function Settings() {
  const { notifSettings, fetchNotifSettings, saveNotifSettings, user } = useStore()
  const { isSupported, requestPermission, subscribeToPush, permissionGranted, scheduleRandomNotifications } = useNotifications()

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [permError, setPermError] = useState(false)

  // Recordatorios planificados
  const [plannedReminders, setPlannedReminders] = useState([])
  // Aleatorio
  const [randomEnabled, setRandomEnabled] = useState(false)
  const [randomTimes, setRandomTimes] = useState(3)
  const [randomStart, setRandomStart] = useState(8)
  const [randomEnd, setRandomEnd] = useState(22)

  useEffect(() => {
    fetchNotifSettings()
  }, [])

  useEffect(() => {
    if (notifSettings) {
      setPlannedReminders(notifSettings.planned_reminders || [])
      setRandomEnabled(notifSettings.random_enabled || false)
      setRandomTimes(notifSettings.random_times_per_day || 3)
      setRandomStart(notifSettings.random_start_hour ?? 8)
      setRandomEnd(notifSettings.random_end_hour ?? 22)
    }
  }, [notifSettings])

  const enableNotifications = async () => {
    const granted = await requestPermission()
    if (!granted) { setPermError(true); return false }
    return true
  }

  const addPlannedReminder = () => {
    setPlannedReminders(r => [...r, { id: Date.now(), time: '09:00', label: '' }])
  }

  const updateReminder = (id, key, val) => {
    setPlannedReminders(r => r.map(rem => rem.id === id ? { ...rem, [key]: val } : rem))
  }

  const removeReminder = (id) => {
    setPlannedReminders(r => r.filter(rem => rem.id !== id))
  }

  const handleSave = async () => {
    setSaving(true)

    if ((randomEnabled || plannedReminders.length > 0) && !permissionGranted) {
      const ok = await enableNotifications()
      if (!ok) { setSaving(false); return }
    }

    let pushSub = notifSettings?.push_subscription || null
    if (!pushSub && permissionGranted) {
      const sub = await subscribeToPush()
      if (sub) pushSub = sub.toJSON()
    }

    const settings = {
      push_subscription: pushSub,
      planned_reminders: plannedReminders,
      random_enabled: randomEnabled,
      random_times_per_day: randomTimes,
      random_start_hour: randomStart,
      random_end_hour: randomEnd,
    }

    const { error } = await saveNotifSettings(settings)
    setSaving(false)

    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      if (randomEnabled) scheduleRandomNotifications(settings)
    }
  }

  const handleSignOut = () => supabase.auth.signOut()

  const formatHour = (h) => `${String(h).padStart(2, '0')}:00`

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>Ajustes</h1>
        </div>
      </header>

      <main className={styles.main}>
        <div className="container">

          {/* Notificaciones */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>🔔 Notificaciones</h2>

            {!isSupported && (
              <p className={styles.warning}>Tu navegador no soporta notificaciones push.</p>
            )}

            {permError && (
              <p className={styles.warning}>
                Has bloqueado las notificaciones. Actívalas en los ajustes del navegador.
              </p>
            )}

            {/* Recordatorios planificados */}
            <div className={styles.block}>
              <div className={styles.blockHeader}>
                <div>
                  <p className={styles.blockTitle}>Recordatorios planificados</p>
                  <p className={styles.blockDesc}>Alertas a horas fijas que tú eliges</p>
                </div>
                <button className={styles.addBtn} onClick={addPlannedReminder}>+ Añadir</button>
              </div>

              {plannedReminders.length === 0 && (
                <p className={styles.emptyText}>No hay recordatorios planificados.</p>
              )}

              {plannedReminders.map(rem => (
                <div key={rem.id} className={styles.reminderRow}>
                  <input
                    type="time"
                    value={rem.time}
                    onChange={e => updateReminder(rem.id, 'time', e.target.value)}
                    className={styles.timeInput}
                  />
                  <input
                    type="text"
                    value={rem.label}
                    onChange={e => updateReminder(rem.id, 'label', e.target.value)}
                    placeholder="Etiqueta (opcional)"
                    className={styles.labelInput}
                  />
                  <button className={styles.removeBtn} onClick={() => removeReminder(rem.id)}>✕</button>
                </div>
              ))}
            </div>

            {/* Recordatorio aleatorio */}
            <div className={styles.block}>
              <div className={styles.blockHeader}>
                <div>
                  <p className={styles.blockTitle}>Recordatorio aleatorio</p>
                  <p className={styles.blockDesc}>Alertas en momentos al azar del día</p>
                </div>
                <button
                  className={`${styles.toggle} ${randomEnabled ? styles.toggleOn : ''}`}
                  onClick={() => setRandomEnabled(v => !v)}
                >
                  {randomEnabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {randomEnabled && (
                <div className={styles.randomConfig}>
                  <div className={styles.configRow}>
                    <label className={styles.configLabel}>Veces al día</label>
                    <div className={styles.counter}>
                      <button onClick={() => setRandomTimes(v => Math.max(1, v - 1))}>−</button>
                      <span>{randomTimes}</span>
                      <button onClick={() => setRandomTimes(v => Math.min(10, v + 1))}>+</button>
                    </div>
                  </div>

                  <div className={styles.configRow}>
                    <label className={styles.configLabel}>Hora de inicio</label>
                    <select value={randomStart} onChange={e => setRandomStart(Number(e.target.value))} className={styles.selectSmall}>
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i} disabled={i >= randomEnd}>{formatHour(i)}</option>
                      ))}
                    </select>
                  </div>

                  <div className={styles.configRow}>
                    <label className={styles.configLabel}>Hora de fin</label>
                    <select value={randomEnd} onChange={e => setRandomEnd(Number(e.target.value))} className={styles.selectSmall}>
                      {Array.from({ length: 24 }, (_, i) => (
                        <option key={i} value={i} disabled={i <= randomStart}>{formatHour(i)}</option>
                      ))}
                    </select>
                  </div>

                  <p className={styles.configNote}>
                    Las alertas se distribuirán aleatoriamente entre {formatHour(randomStart)} y {formatHour(randomEnd)}, {randomTimes} veces al día.
                    Los tiempos se recalculan cada día.
                  </p>
                </div>
              )}
            </div>

            <button
              className={`${styles.saveBtn} ${saved ? styles.savedBtn : ''}`}
              onClick={handleSave}
              disabled={saving}
            >
              {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar ajustes'}
            </button>
          </section>

          {/* Cuenta */}
          <section className={styles.section}>
            <h2 className={styles.sectionTitle}>👤 Cuenta</h2>
            <div className={styles.block}>
              <p className={styles.emailText}>{user?.email}</p>
              <button className={styles.signOutBtn} onClick={handleSignOut}>
                Cerrar sesión
              </button>
            </div>
          </section>

        </div>
      </main>

      <BottomNav active="settings" />
    </div>
  )
}

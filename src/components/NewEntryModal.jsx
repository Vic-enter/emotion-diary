import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EMOTIONS } from '../lib/emotions'
import { useStore } from '../store'
import styles from './NewEntryModal.module.css'

const STEPS = ['emotion', 'details', 'done']

export default function NewEntryModal({ onClose, isRandomSample = false }) {
  const { addEntry } = useStore()
  const [step, setStep] = useState(0)
  const [saving, setSaving] = useState(false)

  const [form, setForm] = useState({
    emotion: '',
    emotion_intensity: 5,
    thought: '',
    body_sensation: '',
    context: '',
    action_impulse: '',
    final_behavior: '',
    is_random_sample: isRandomSample
  })

  const update = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const handleSave = async () => {
    setSaving(true)
    const { error } = await addEntry(form)
    setSaving(false)
    if (!error) setStep(2)
  }

  return (
    <div className={styles.overlay} onClick={e => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div
        className={styles.sheet}
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
      >
        {/* Handle */}
        <div className={styles.handle} />

        {/* Header */}
        <div className={styles.header}>
          {step > 0 && step < 2 && (
            <button className={styles.backBtn} onClick={() => setStep(s => s - 1)}>← Volver</button>
          )}
          <h2 className={styles.title}>
            {step === 0 && '¿Cómo te sientes?'}
            {step === 1 && 'Cuéntame más'}
            {step === 2 && ''}
          </h2>
          {isRandomSample && step < 2 && (
            <span className={styles.badge}>Aleatorio 🎲</span>
          )}
          {step < 2 && (
            <button className={styles.closeBtn} onClick={onClose}>✕</button>
          )}
        </div>

        {/* Steps */}
        {step < 2 && (
          <div className={styles.progress}>
            <div className={styles.progressFill} style={{ width: `${(step + 1) / 2 * 100}%` }} />
          </div>
        )}

        <AnimatePresence mode="wait">
          {/* STEP 0: Selector de emoción */}
          {step === 0 && (
            <motion.div key="step0" className={styles.content}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>

              <div className={styles.emotionGrid}>
                {EMOTIONS.map(emotion => (
                  <button
                    key={emotion.id}
                    className={`${styles.emotionBtn} ${form.emotion === emotion.id ? styles.selected : ''}`}
                    style={form.emotion === emotion.id
                      ? { background: emotion.bg, borderColor: emotion.color, color: emotion.color }
                      : {}}
                    onClick={() => update('emotion', emotion.id)}
                  >
                    <span className={styles.emotionEmoji}>{emotion.emoji}</span>
                    <span className={styles.emotionLabel}>{emotion.label}</span>
                  </button>
                ))}
              </div>

              {form.emotion && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                  className={styles.intensitySection}>
                  <label className={styles.label}>
                    Intensidad: <strong>{form.emotion_intensity}/10</strong>
                  </label>
                  <input
                    type="range" min={1} max={10} value={form.emotion_intensity}
                    onChange={e => update('emotion_intensity', Number(e.target.value))}
                    className={styles.slider}
                    style={{ '--val': `${(form.emotion_intensity - 1) / 9 * 100}%` }}
                  />
                  <div className={styles.sliderLabels}>
                    <span>Leve</span><span>Moderada</span><span>Intensa</span>
                  </div>
                </motion.div>
              )}

              <button
                className={styles.nextBtn}
                disabled={!form.emotion}
                onClick={() => setStep(1)}
              >
                Continuar →
              </button>
            </motion.div>
          )}

          {/* STEP 1: Detalles */}
          {step === 1 && (
            <motion.div key="step1" className={styles.content}
              initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }}>

              <div className={styles.fields}>
                <div className={styles.field}>
                  <label className={styles.label}>
                    💭 Pensamiento
                    <span className={styles.optional}>opcional</span>
                  </label>
                  <textarea
                    value={form.thought}
                    onChange={e => update('thought', e.target.value)}
                    placeholder="¿Qué estás pensando en este momento?"
                    rows={2}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>
                    🫀 Sensación corporal
                    <span className={styles.optional}>opcional</span>
                  </label>
                  <textarea
                    value={form.body_sensation}
                    onChange={e => update('body_sensation', e.target.value)}
                    placeholder="Tensión en el pecho, nudo en el estómago..."
                    rows={2}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>
                    🌍 Contexto
                    <span className={styles.optional}>opcional</span>
                  </label>
                  <textarea
                    value={form.context}
                    onChange={e => update('context', e.target.value)}
                    placeholder="¿Qué ha pasado? ¿Dónde estás?"
                    rows={2}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>
                    ⚡ Impulso de acción
                    <span className={styles.optional}>opcional</span>
                  </label>
                  <textarea
                    value={form.action_impulse}
                    onChange={e => update('action_impulse', e.target.value)}
                    placeholder="¿Qué te dan ganas de hacer?"
                    rows={2}
                  />
                </div>

                <div className={styles.field}>
                  <label className={styles.label}>
                    ✅ Conducta definitiva
                    <span className={styles.optional}>opcional</span>
                  </label>
                  <textarea
                    value={form.final_behavior}
                    onChange={e => update('final_behavior', e.target.value)}
                    placeholder="¿Qué has hecho o vas a hacer?"
                    rows={2}
                  />
                </div>
              </div>

              <button className={styles.nextBtn} disabled={saving} onClick={handleSave}>
                {saving ? 'Guardando...' : 'Guardar registro ✓'}
              </button>
            </motion.div>
          )}

          {/* STEP 2: Confirmación */}
          {step === 2 && (
            <motion.div key="step2" className={styles.done}
              initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
              <div className={styles.doneIcon}>
                {EMOTIONS.find(e => e.id === form.emotion)?.emoji || '🌿'}
              </div>
              <h3 className={styles.doneTitle}>Registro guardado</h3>
              <p className={styles.doneText}>
                Cada momento que dedicas a observarte<br />es un acto de cuidado.
              </p>
              <button className={styles.nextBtn} onClick={onClose}>Cerrar</button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  )
}

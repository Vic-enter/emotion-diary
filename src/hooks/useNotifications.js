import { useEffect, useCallback } from 'react'
import { useStore } from '../store'

const VAPID_PUBLIC_KEY = import.meta.env.VITE_VAPID_PUBLIC_KEY

function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  return new Uint8Array([...rawData].map(c => c.charCodeAt(0)))
}

// Calcula cuándo deben dispararse las notificaciones aleatorias del día
function calculateRandomTimes(timesPerDay, startHour, endHour) {
  const times = []
  const totalMinutes = (endHour - startHour) * 60
  const segment = Math.floor(totalMinutes / timesPerDay)

  for (let i = 0; i < timesPerDay; i++) {
    const minOffset = i * segment
    const randomOffset = minOffset + Math.floor(Math.random() * segment)
    const totalMins = startHour * 60 + randomOffset
    const hour = Math.floor(totalMins / 60)
    const minute = totalMins % 60
    times.push({ hour, minute })
  }
  return times
}

// Guarda en localStorage los tiempos aleatorios calculados para hoy
function getTodayRandomTimes(settings) {
  const today = new Date().toDateString()
  const stored = localStorage.getItem('random_times')
  if (stored) {
    const parsed = JSON.parse(stored)
    if (parsed.date === today && parsed.configHash === getConfigHash(settings)) {
      return parsed.times
    }
  }
  const times = calculateRandomTimes(
    settings.random_times_per_day,
    settings.random_start_hour,
    settings.random_end_hour
  )
  localStorage.setItem('random_times', JSON.stringify({
    date: today,
    times,
    configHash: getConfigHash(settings)
  }))
  return times
}

function getConfigHash(s) {
  return `${s.random_times_per_day}-${s.random_start_hour}-${s.random_end_hour}`
}

export function useNotifications() {
  const { notifSettings, saveNotifSettings } = useStore()

  const isSupported = 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window

  const requestPermission = useCallback(async () => {
    if (!isSupported) return false
    const permission = await Notification.requestPermission()
    return permission === 'granted'
  }, [isSupported])

  const subscribeToPush = useCallback(async () => {
    if (!isSupported || !VAPID_PUBLIC_KEY) return null
    try {
      const reg = await navigator.serviceWorker.ready
      const existing = await reg.pushManager.getSubscription()
      if (existing) return existing

      const subscription = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY)
      })
      return subscription
    } catch (err) {
      console.error('Error suscribiendo push:', err)
      return null
    }
  }, [isSupported])

  // Programa notificaciones locales para las alertas aleatorias
  // En producción esto debería manejarse en un servidor con web-push
  // Aquí usamos notifications locales del SW como fallback
  const scheduleRandomNotifications = useCallback(async (settings) => {
    if (!settings?.random_enabled) return
    const times = getTodayRandomTimes(settings)
    const now = new Date()

    // Enviar al SW los tiempos programados
    if ('serviceWorker' in navigator) {
      const reg = await navigator.serviceWorker.ready
      if (reg.active) {
        reg.active.postMessage({
          type: 'SCHEDULE_RANDOM',
          times: times.map(t => {
            const d = new Date()
            d.setHours(t.hour, t.minute, 0, 0)
            return d.getTime()
          }).filter(t => t > now.getTime())
        })
      }
    }
  }, [])

  // Reagendar cuando cambien los settings
  useEffect(() => {
    if (notifSettings?.random_enabled) {
      scheduleRandomNotifications(notifSettings)
    }
  }, [notifSettings, scheduleRandomNotifications])

  // Programar para mañana a medianoche
  useEffect(() => {
    if (!notifSettings?.random_enabled) return
    const now = new Date()
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    tomorrow.setHours(0, 1, 0, 0)
    const msUntilMidnight = tomorrow - now

    const timeout = setTimeout(() => {
      scheduleRandomNotifications(notifSettings)
    }, msUntilMidnight)

    return () => clearTimeout(timeout)
  }, [notifSettings, scheduleRandomNotifications])

  return {
    isSupported,
    requestPermission,
    subscribeToPush,
    scheduleRandomNotifications,
    permissionGranted: isSupported && Notification.permission === 'granted'
  }
}

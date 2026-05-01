export const EMOTIONS = [
  { id: 'alegria',    label: 'Alegría',     emoji: '😊', color: '#E8A838', bg: '#FEF3DC' },
  { id: 'calma',      label: 'Calma',       emoji: '😌', color: '#6B9E8A', bg: '#E0F2EC' },
  { id: 'amor',       label: 'Amor',        emoji: '🤍', color: '#C07878', bg: '#FCE8E8' },
  { id: 'orgullo',    label: 'Orgullo',     emoji: '🌟', color: '#8A9E6B', bg: '#EDF4E0' },
  { id: 'sorpresa',   label: 'Sorpresa',    emoji: '😲', color: '#C89A5A', bg: '#F9EDD8' },
  { id: 'tristeza',   label: 'Tristeza',    emoji: '😔', color: '#6B8FA8', bg: '#E0ECF6' },
  { id: 'ansiedad',   label: 'Ansiedad',    emoji: '😰', color: '#A87B6B', bg: '#F5E8E4' },
  { id: 'miedo',      label: 'Miedo',       emoji: '😨', color: '#7B6B9E', bg: '#EDE8F8' },
  { id: 'ira',        label: 'Ira',         emoji: '😤', color: '#C05A3E', bg: '#FAE4DC' },
  { id: 'asco',       label: 'Asco',        emoji: '😣', color: '#6B8A5A', bg: '#E4F0DC' },
  { id: 'culpa',      label: 'Culpa',       emoji: '😞', color: '#8A7B6B', bg: '#F0EAE4' },
  { id: 'verguenza',  label: 'Vergüenza',   emoji: '😳', color: '#9E7B8A', bg: '#F5E8F0' },
]

export const getEmotion = (id) => EMOTIONS.find(e => e.id === id)

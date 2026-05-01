-- Tabla principal de entradas emocionales
CREATE TABLE entries (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  emotion TEXT NOT NULL,
  emotion_intensity INTEGER CHECK (emotion_intensity BETWEEN 1 AND 10),
  thought TEXT,
  body_sensation TEXT,
  context TEXT,
  action_impulse TEXT,
  final_behavior TEXT,
  is_random_sample BOOLEAN DEFAULT FALSE
);

-- Tabla de configuración de notificaciones
CREATE TABLE notification_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  push_subscription JSONB,
  -- Recordatorios planificados
  planned_reminders JSONB DEFAULT '[]',
  -- Recordatorio aleatorio
  random_enabled BOOLEAN DEFAULT FALSE,
  random_times_per_day INTEGER DEFAULT 3 CHECK (random_times_per_day BETWEEN 1 AND 10),
  random_start_hour INTEGER DEFAULT 8 CHECK (random_start_hour BETWEEN 0 AND 23),
  random_end_hour INTEGER DEFAULT 22 CHECK (random_end_hour BETWEEN 0 AND 23),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Row Level Security
ALTER TABLE entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own entries" ON entries FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users see own settings" ON notification_settings FOR ALL USING (auth.uid() = user_id);

-- Índices
CREATE INDEX entries_user_created ON entries(user_id, created_at DESC);

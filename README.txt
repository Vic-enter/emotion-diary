# 🌿 Diario de Emociones

App web PWA para registro de emociones, basada en el modelo DBT.

## Stack
- **Frontend**: React + Vite
- **Base de datos**: Supabase
- **Notificaciones**: Web Push API + Service Worker
- **PWA**: Vite PWA Plugin

## Configuración

### 1. Instalar dependencias
```bash
npm install
```

### 2. Configurar Supabase
1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Ve a **SQL Editor** y ejecuta el contenido de `supabase/schema.sql`
3. Copia las credenciales de **Settings > API**
4. Renombra `.env.example` a `.env` y completa los valores

### 3. Ejecutar en desarrollo
```bash
npm run dev
```

### 4. Build para producción
```bash
npm run build
```

## Variables de entorno
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=tu_anon_key
VITE_VAPID_PUBLIC_KEY=tu_vapid_public_key
```

## Generar claves VAPID (para notificaciones push)
```bash
npx web-push generate-vapid-keys
```

## Estructura del proyecto
```
src/
  components/       # Componentes React
  pages/            # Vistas principales
  hooks/            # Custom hooks
  lib/              # Supabase client, helpers
  store/            # Estado global (Zustand)
  styles/           # CSS global y variables
public/
  sw.js             # Service Worker
supabase/
  schema.sql        # Esquema de base de datos
```

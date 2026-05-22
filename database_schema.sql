-- =============================================================================
-- ESQUEMA SQL COMPLETO: VIRTUAL IA
-- Base de datos: PostgreSQL (Supabase)
-- Descripción: Esquema completo para la gestión de personajes, guiones,
--              ideas, suscripciones y analytics de videos con IA.
-- =============================================================================
-- AUTOR: Virtual IA Team
-- FECHA: 2026-05-22
-- =============================================================================

-- =============================================================================
-- SECCIÓN 1: EXTENSIONES
-- =============================================================================

-- Extensión para generar UUIDs automáticamente
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =============================================================================
-- SECCIÓN 2: FUNCIONES DE UTILIDAD
-- =============================================================================

-- Función para actualizar automáticamente el campo updated_at
-- Se aplica a todas las tablas que contienen este campo
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- =============================================================================
-- SECCIÓN 3: TABLAS PRINCIPALES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- TABLA: users
-- Descripción: Usuarios de la aplicación. Almacena información del perfil
--              y preferencias de cada usuario registrado.
-- Nota: El campo auth_id referencia a auth.users de Supabase Auth.
-- -----------------------------------------------------------------------------
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  auth_id UUID UNIQUE NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  full_name VARCHAR(255),
  avatar_url TEXT,
  bio TEXT,
  theme VARCHAR(20) DEFAULT 'light' CHECK (theme IN ('light', 'dark')),
  language VARCHAR(10) DEFAULT 'es',
  timezone VARCHAR(50) DEFAULT 'Europe/Madrid',
  budget_total DECIMAL(10, 2) DEFAULT 0.00,
  is_active BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE users IS 'Usuarios registrados en la aplicación Virtual IA';
COMMENT ON COLUMN users.auth_id IS 'Referencia a auth.users del sistema de autenticación de Supabase';
COMMENT ON COLUMN users.budget_total IS 'Presupuesto mensual disponible para suscripciones y servicios';

-- Índices para users
CREATE INDEX idx_users_auth_id ON users(auth_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_created_at ON users(created_at DESC);

-- Trigger para updated_at en users
CREATE TRIGGER trigger_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: characters
-- Descripción: Personajes virtuales creados por los usuarios para sus videos.
--              Cada personaje tiene un perfil detallado con rasgos de
--              personalidad, historia, miedos, sueños, etc.
-- -----------------------------------------------------------------------------
CREATE TABLE characters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  age VARCHAR(100),
  origin VARCHAR(255),
  physical_description TEXT,
  personality_traits TEXT,
  obsession VARCHAR(500),
  contradictory_values TEXT,
  voice_characteristics TEXT,
  target_audience TEXT,
  backstory TEXT,
  fears TEXT,
  dreams TEXT,
  catchphrases TEXT,
  key_relationships TEXT,
  strengths TEXT,
  weaknesses TEXT,
  emotional_transitions TEXT,
  avatar_image_url TEXT,
  notes TEXT,
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE characters IS 'Personajes virtuales creados por los usuarios';
COMMENT ON COLUMN characters.user_id IS 'Referencia al usuario propietario del personaje';
COMMENT ON COLUMN characters.obsession IS 'Obsesión o motivación principal del personaje';
COMMENT ON COLUMN characters.contradictory_values IS 'Valores contradictorios que dan profundidad al personaje';
COMMENT ON COLUMN characters.emotional_transitions IS 'Transiciones emocionales clave del personaje';

-- Índices para characters
CREATE INDEX idx_characters_user_id ON characters(user_id);
CREATE INDEX idx_characters_name ON characters(name);
CREATE INDEX idx_characters_is_favorite ON characters(is_favorite);
CREATE INDEX idx_characters_user_created ON characters(user_id, created_at DESC);

-- Trigger para updated_at en characters
CREATE TRIGGER trigger_characters_updated_at
  BEFORE UPDATE ON characters
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: scripts
-- Descripción: Guiones de videos creados por los usuarios. Cada guión puede
--              estar asociado a un personaje y contiene todo el contenido
--              necesario para producir el video.
-- -----------------------------------------------------------------------------
CREATE TABLE scripts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  character_id UUID REFERENCES characters(id) ON DELETE SET NULL,
  title VARCHAR(500) NOT NULL,
  platform VARCHAR(50) NOT NULL CHECK (platform IN ('TikTok', 'Instagram', 'YouTube', 'Facebook')),
  background VARCHAR(100) CHECK (background IN ('black', 'office', 'living', 'park', 'cafeteria', 'other')),
  secondary_characters VARCHAR(500),
  category VARCHAR(100),
  estimated_duration VARCHAR(100),
  script_content TEXT NOT NULL,
  direction_notes TEXT,
  recommended_music VARCHAR(255),
  suggested_hashtags TEXT,
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'ready', 'recorded', 'published')),
  views_count INT DEFAULT 0,
  likes_count INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  shares_count INT DEFAULT 0,
  script_version INT DEFAULT 1,
  is_favorite BOOLEAN DEFAULT false,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE scripts IS 'Guiones de videos creados por los usuarios';
COMMENT ON COLUMN scripts.platform IS 'Plataforma destino del video: TikTok, Instagram, YouTube, Facebook';
COMMENT ON COLUMN scripts.background IS 'Fondo sugerido para el video';
COMMENT ON COLUMN scripts.status IS 'Estado del guión: draft, ready, recorded, published';
COMMENT ON COLUMN scripts.script_version IS 'Versión actual del guión para control de historial';

-- Índices para scripts
CREATE INDEX idx_scripts_user_id ON scripts(user_id);
CREATE INDEX idx_scripts_character_id ON scripts(character_id);
CREATE INDEX idx_scripts_platform ON scripts(platform);
CREATE INDEX idx_scripts_status ON scripts(status);
CREATE INDEX idx_scripts_user_created ON scripts(user_id, created_at DESC);
CREATE INDEX idx_scripts_user_status ON scripts(user_id, status);

-- Trigger para updated_at en scripts
CREATE TRIGGER trigger_scripts_updated_at
  BEFORE UPDATE ON scripts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: script_versions
-- Descripción: Historial de versiones de guiones. Cada vez que un guión
--              se modifica, se guarda una copia del contenido anterior.
-- -----------------------------------------------------------------------------
CREATE TABLE script_versions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  script_id UUID NOT NULL REFERENCES scripts(id) ON DELETE CASCADE,
  version INT NOT NULL,
  script_content TEXT NOT NULL,
  direction_notes TEXT,
  changed_by_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  change_description VARCHAR(500),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE script_versions IS 'Historial de versiones de guiones';
COMMENT ON COLUMN script_versions.version IS 'Número de versión secuencial';
COMMENT ON COLUMN script_versions.change_description IS 'Descripción breve de los cambios realizados';

-- Índices para script_versions
CREATE INDEX idx_script_versions_script_id ON script_versions(script_id);
CREATE INDEX idx_script_versions_version ON script_versions(script_id, version);


-- -----------------------------------------------------------------------------
-- TABLA: ideas
-- Descripción: Banco de ideas para futuros videos. Los usuarios pueden
--              registrar ideas, clasificarlas y darles prioridad.
-- -----------------------------------------------------------------------------
CREATE TABLE ideas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  concept TEXT NOT NULL,
  category VARCHAR(100) CHECK (category IN ('humor', 'tutorial', 'vlog', 'reacción', 'experiencia', 'motivación', 'crítica', 'otro')),
  involved_characters VARCHAR(500),
  hook TEXT,
  reference_videos VARCHAR(500),
  notes TEXT,
  status VARCHAR(50) DEFAULT 'draft' CHECK (status IN ('draft', 'in_progress', 'completed')),
  priority INT DEFAULT 5 CHECK (priority >= 1 AND priority <= 10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE ideas IS 'Banco de ideas para videos futuros';
COMMENT ON COLUMN ideas.hook IS 'Gancho de 2 segundos para captar atención';
COMMENT ON COLUMN ideas.priority IS 'Prioridad del 1 al 10, siendo 10 la más importante';

-- Índices para ideas
CREATE INDEX idx_ideas_user_id ON ideas(user_id);
CREATE INDEX idx_ideas_category ON ideas(category);
CREATE INDEX idx_ideas_status ON ideas(status);
CREATE INDEX idx_ideas_priority ON ideas(priority DESC);
CREATE INDEX idx_ideas_user_created ON ideas(user_id, created_at DESC);

-- Trigger para updated_at en ideas
CREATE TRIGGER trigger_ideas_updated_at
  BEFORE UPDATE ON ideas
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: subscriptions
-- Descripción: Suscripciones a servicios externos utilizados para la
--              producción de contenido (Midjourney, ElevenLabs, etc.)
-- NOTA: Las contraseñas deben estar encriptadas en la aplicación antes
--       de almacenarse, nunca en texto plano.
-- -----------------------------------------------------------------------------
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  service_name VARCHAR(255) NOT NULL,
  monthly_cost DECIMAL(10, 2) NOT NULL,
  billing_cycle VARCHAR(50) NOT NULL CHECK (billing_cycle IN ('monthly', 'quarterly', 'yearly')),
  status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'paused')),
  email VARCHAR(255),
  password_encrypted VARCHAR(500),
  access_url VARCHAR(500),
  description TEXT,
  renewal_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE subscriptions IS 'Suscripciones a servicios de producción de contenido';
COMMENT ON COLUMN subscriptions.password_encrypted IS 'Contraseña encriptada por la aplicación. NUNCA almacenar en texto plano.';
COMMENT ON COLUMN subscriptions.monthly_cost IS 'Costo mensual en la moneda del usuario';
COMMENT ON COLUMN subscriptions.renewal_date IS 'Fecha de próxima renovación o pago';

-- Índices para subscriptions
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_subscriptions_status ON subscriptions(status);
CREATE INDEX idx_subscriptions_user_status ON subscriptions(user_id, status);
CREATE INDEX idx_subscriptions_renewal_date ON subscriptions(renewal_date);

-- Trigger para updated_at en subscriptions
CREATE TRIGGER trigger_subscriptions_updated_at
  BEFORE UPDATE ON subscriptions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: video_analytics
-- Descripción: Métricas y estadísticas de videos publicados en distintas
--              plataformas. Permite analizar el rendimiento del contenido.
-- -----------------------------------------------------------------------------
CREATE TABLE video_analytics (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  script_id UUID REFERENCES scripts(id) ON DELETE SET NULL,
  platform VARCHAR(50) NOT NULL CHECK (platform IN ('TikTok', 'Instagram', 'YouTube', 'Facebook')),
  video_title VARCHAR(500) NOT NULL,
  views INT DEFAULT 0,
  likes INT DEFAULT 0,
  comments INT DEFAULT 0,
  shares INT DEFAULT 0,
  followers_at_date INT,
  engagement_rate DECIMAL(5, 2) GENERATED ALWAYS AS (
    CASE WHEN views > 0
      THEN ROUND(((likes + comments + shares) * 100.0 / views), 2)
      ELSE 0
    END
  ) STORED,
  video_url VARCHAR(500),
  notes TEXT,
  recorded_date DATE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE video_analytics IS 'Métricas de rendimiento de videos publicados';
COMMENT ON COLUMN video_analytics.engagement_rate IS 'Tasa de engagement calculada automáticamente: (likes+comments+shares)*100/views';
COMMENT ON COLUMN video_analytics.followers_at_date IS 'Cantidad de seguidores en la plataforma en la fecha del video';

-- Índices para video_analytics
CREATE INDEX idx_video_analytics_user_id ON video_analytics(user_id);
CREATE INDEX idx_video_analytics_platform ON video_analytics(platform);
CREATE INDEX idx_video_analytics_recorded_date ON video_analytics(recorded_date DESC);
CREATE INDEX idx_video_analytics_user_date ON video_analytics(user_id, recorded_date DESC);
CREATE INDEX idx_video_analytics_script_id ON video_analytics(script_id);

-- Trigger para updated_at en video_analytics
CREATE TRIGGER trigger_video_analytics_updated_at
  BEFORE UPDATE ON video_analytics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- -----------------------------------------------------------------------------
-- TABLA: platform_followers
-- Descripción: Seguimiento histórico del crecimiento de seguidores
--              en cada plataforma social.
-- -----------------------------------------------------------------------------
CREATE TABLE platform_followers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL CHECK (platform IN ('TikTok', 'Instagram', 'YouTube', 'Facebook')),
  follower_count INT NOT NULL,
  recording_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE platform_followers IS 'Historial de seguidores por plataforma social';
COMMENT ON COLUMN platform_followers.recording_date IS 'Fecha en que se registró la cantidad de seguidores';

-- Índices para platform_followers
CREATE INDEX idx_platform_followers_user_id ON platform_followers(user_id);
CREATE INDEX idx_platform_followers_platform ON platform_followers(platform);
CREATE INDEX idx_platform_followers_recording_date ON platform_followers(recording_date DESC);
CREATE INDEX idx_platform_followers_user_date ON platform_followers(user_id, recording_date DESC);

-- Restricción única para evitar duplicados por usuario, plataforma y fecha
CREATE UNIQUE INDEX idx_platform_followers_unique
  ON platform_followers(user_id, platform, recording_date);


-- -----------------------------------------------------------------------------
-- TABLA: budget_tracking
-- Descripción: Seguimiento mensual del presupuesto y gastos. Los campos
--              total_spent y remaining_budget se calculan automáticamente
--              basándose en las suscripciones activas del usuario.
-- -----------------------------------------------------------------------------
CREATE TABLE budget_tracking (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month DATE NOT NULL,
  total_budget DECIMAL(10, 2) NOT NULL,
  total_spent DECIMAL(10, 2) DEFAULT 0.00,
  remaining_budget DECIMAL(10, 2) DEFAULT 0.00,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Comentarios descriptivos
COMMENT ON TABLE budget_tracking IS 'Seguimiento mensual de presupuesto y gastos';
COMMENT ON COLUMN budget_tracking.month IS 'Primer día del mes correspondiente';
COMMENT ON COLUMN budget_tracking.total_spent IS 'Total gastado en suscripciones activas. Actualizar mediante trigger o aplicación.';
COMMENT ON COLUMN budget_tracking.remaining_budget IS 'Presupuesto restante. Actualizar mediante trigger o aplicación.';

-- Índices para budget_tracking
CREATE INDEX idx_budget_tracking_user_id ON budget_tracking(user_id);
CREATE INDEX idx_budget_tracking_month ON budget_tracking(month DESC);
CREATE INDEX idx_budget_tracking_user_month ON budget_tracking(user_id, month DESC);

-- Restricción única para evitar duplicados por usuario y mes
CREATE UNIQUE INDEX idx_budget_tracking_unique
  ON budget_tracking(user_id, month);

-- Trigger para updated_at en budget_tracking
CREATE TRIGGER trigger_budget_tracking_updated_at
  BEFORE UPDATE ON budget_tracking
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at();


-- =============================================================================
-- SECCIÓN 4: FUNCION PARA ACTUALIZAR PRESUPUESTO
-- =============================================================================

-- Función para recalcular el presupuesto basado en suscripciones activas
CREATE OR REPLACE FUNCTION recalculate_budget(p_user_id UUID, p_month DATE)
RETURNS VOID AS $$
DECLARE
  v_total_spent DECIMAL(10, 2);
BEGIN
  -- Calcular el total gastado en suscripciones activas
  SELECT COALESCE(SUM(monthly_cost), 0.00)
  INTO v_total_spent
  FROM subscriptions
  WHERE user_id = p_user_id
    AND status = 'active';

  -- Actualizar o insertar el registro de presupuesto
  INSERT INTO budget_tracking (user_id, month, total_spent, remaining_budget)
  VALUES (
    p_user_id,
    p_month,
    v_total_spent,
    (SELECT budget_total FROM users WHERE id = p_user_id) - v_total_spent
  )
  ON CONFLICT (user_id, month)
  DO UPDATE SET
    total_spent = v_total_spent,
    remaining_budget = EXCLUDED.total_budget - v_total_spent,
    updated_at = NOW();
END;
$$ LANGUAGE plpgsql;

COMMENT ON FUNCTION recalculate_budget IS 'Recalcula el presupuesto mensual basándose en las suscripciones activas';


-- =============================================================================
-- SECCIÓN 5: ROW LEVEL SECURITY (RLS)
-- =============================================================================

-- Habilitar RLS en todas las tablas que contienen datos sensibles por usuario
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;
ALTER TABLE script_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ideas ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE video_analytics ENABLE ROW LEVEL SECURITY;
ALTER TABLE platform_followers ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_tracking ENABLE ROW LEVEL SECURITY;

-- NOTA: La tabla users NO tiene RLS habilitado porque los perfiles públicos
-- pueden ser accesibles. Si se requiere privacidad total, habilitar RLS aquí también.

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: characters
-- -----------------------------------------------------------------------------
CREATE POLICY "characters_select_own"
  ON characters FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "characters_insert_own"
  ON characters FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "characters_update_own"
  ON characters FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "characters_delete_own"
  ON characters FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: scripts
-- -----------------------------------------------------------------------------
CREATE POLICY "scripts_select_own"
  ON scripts FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "scripts_insert_own"
  ON scripts FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "scripts_update_own"
  ON scripts FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "scripts_delete_own"
  ON scripts FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: script_versions
-- -----------------------------------------------------------------------------
CREATE POLICY "script_versions_select_own"
  ON script_versions FOR SELECT
  USING (
    script_id IN (
      SELECT id FROM scripts WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "script_versions_insert_own"
  ON script_versions FOR INSERT
  WITH CHECK (
    script_id IN (
      SELECT id FROM scripts WHERE user_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: ideas
-- -----------------------------------------------------------------------------
CREATE POLICY "ideas_select_own"
  ON ideas FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "ideas_insert_own"
  ON ideas FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "ideas_update_own"
  ON ideas FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "ideas_delete_own"
  ON ideas FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: subscriptions
-- -----------------------------------------------------------------------------
CREATE POLICY "subscriptions_select_own"
  ON subscriptions FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "subscriptions_insert_own"
  ON subscriptions FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "subscriptions_update_own"
  ON subscriptions FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "subscriptions_delete_own"
  ON subscriptions FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: video_analytics
-- -----------------------------------------------------------------------------
CREATE POLICY "video_analytics_select_own"
  ON video_analytics FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "video_analytics_insert_own"
  ON video_analytics FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "video_analytics_update_own"
  ON video_analytics FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "video_analytics_delete_own"
  ON video_analytics FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: platform_followers
-- -----------------------------------------------------------------------------
CREATE POLICY "platform_followers_select_own"
  ON platform_followers FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "platform_followers_insert_own"
  ON platform_followers FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "platform_followers_update_own"
  ON platform_followers FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "platform_followers_delete_own"
  ON platform_followers FOR DELETE
  USING (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- POLÍTICAS RLS: budget_tracking
-- -----------------------------------------------------------------------------
CREATE POLICY "budget_tracking_select_own"
  ON budget_tracking FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "budget_tracking_insert_own"
  ON budget_tracking FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "budget_tracking_update_own"
  ON budget_tracking FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "budget_tracking_delete_own"
  ON budget_tracking FOR DELETE
  USING (user_id = auth.uid());


-- =============================================================================
-- SECCIÓN 6: VISTAS (VIEWS)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- VISTA: user_analytics_summary
-- Descripción: Resumen consolidado de métricas por usuario incluyendo
--              total de videos, vistas, engagement promedio, etc.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW user_analytics_summary AS
SELECT
  u.id AS user_id,
  u.username,
  u.email,
  COUNT(DISTINCT va.id) AS total_videos,
  COALESCE(SUM(va.views), 0) AS total_views,
  COALESCE(SUM(va.likes), 0) AS total_likes,
  COALESCE(SUM(va.comments), 0) AS total_comments,
  COALESCE(SUM(va.shares), 0) AS total_shares,
  ROUND(
    CASE WHEN COALESCE(SUM(va.views), 0) > 0
      THEN (COALESCE(SUM(va.likes + va.comments + va.shares), 0) * 100.0 / SUM(va.views))
      ELSE 0
    END, 2
  ) AS avg_engagement_rate,
  COUNT(DISTINCT s.id) AS total_scripts,
  COUNT(DISTINCT c.id) AS total_characters,
  COUNT(DISTINCT i.id) AS total_ideas,
  MAX(va.recorded_date) AS last_video_date
FROM users u
LEFT JOIN video_analytics va ON va.user_id = u.id
LEFT JOIN scripts s ON s.user_id = u.id
LEFT JOIN characters c ON c.user_id = u.id
LEFT JOIN ideas i ON i.user_id = u.id
GROUP BY u.id, u.username, u.email;

COMMENT ON VIEW user_analytics_summary IS 'Resumen consolidado de métricas de rendimiento por usuario';


-- -----------------------------------------------------------------------------
-- VISTA: subscription_summary
-- Descripción: Resumen de gastos en suscripciones por usuario incluyendo
--              total gastado mensualmente y presupuesto disponible.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW subscription_summary AS
SELECT
  u.id AS user_id,
  u.username,
  u.email,
  u.budget_total,
  COALESCE(SUM(CASE WHEN sub.status = 'active' THEN sub.monthly_cost ELSE 0 END), 0) AS total_monthly_spent,
  u.budget_total - COALESCE(SUM(CASE WHEN sub.status = 'active' THEN sub.monthly_cost ELSE 0 END), 0) AS remaining_budget,
  COUNT(DISTINCT sub.id) AS total_subscriptions,
  COUNT(DISTINCT CASE WHEN sub.status = 'active' THEN sub.id END) AS active_subscriptions,
  COUNT(DISTINCT CASE WHEN sub.status = 'inactive' THEN sub.id END) AS inactive_subscriptions,
  COUNT(DISTINCT CASE WHEN sub.status = 'paused' THEN sub.id END) AS paused_subscriptions
FROM users u
LEFT JOIN subscriptions sub ON sub.user_id = u.id
GROUP BY u.id, u.username, u.email, u.budget_total;

COMMENT ON VIEW subscription_summary IS 'Resumen de suscripciones y gastos por usuario';


-- -----------------------------------------------------------------------------
-- VISTA: character_usage
-- Descripción: Estadísticas de uso de personajes incluyendo cuántas veces
--              aparecen en guiones y métricas de popularidad.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW character_usage AS
SELECT
  c.id AS character_id,
  c.user_id,
  c.name,
  c.is_favorite,
  COUNT(DISTINCT s.id) AS scripts_count,
  COALESCE(SUM(va.views), 0) AS total_views,
  COALESCE(SUM(va.likes), 0) AS total_likes,
  MAX(s.created_at) AS last_used_at
FROM characters c
LEFT JOIN scripts s ON s.character_id = c.id
LEFT JOIN video_analytics va ON va.script_id = s.id
GROUP BY c.id, c.user_id, c.name, c.is_favorite;

COMMENT ON VIEW character_usage IS 'Estadísticas de uso y popularidad de personajes';


-- -----------------------------------------------------------------------------
-- VISTA: monthly_platform_stats
-- Descripción: Estadísticas mensuales agregadas por plataforma para cada usuario.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW monthly_platform_stats AS
SELECT
  user_id,
  platform,
  DATE_TRUNC('month', recorded_date) AS month,
  COUNT(*) AS videos_count,
  SUM(views) AS total_views,
  SUM(likes) AS total_likes,
  SUM(comments) AS total_comments,
  SUM(shares) AS total_shares,
  ROUND(
    CASE WHEN SUM(views) > 0
      THEN (SUM(likes + comments + shares) * 100.0 / SUM(views))
      ELSE 0
    END, 2
  ) AS avg_engagement_rate
FROM video_analytics
GROUP BY user_id, platform, DATE_TRUNC('month', recorded_date);

COMMENT ON VIEW monthly_platform_stats IS 'Estadísticas mensuales de videos por plataforma';


-- =============================================================================
-- SECCIÓN 7: DATOS INICIALES (OPCIONAL)
-- =============================================================================

-- Insertar usuario de ejemplo (descomentar si es necesario)
-- INSERT INTO users (auth_id, email, username, full_name, budget_total)
-- VALUES (
--   '00000000-0000-0000-0000-000000000000',
--   'ejemplo@virtualia.com',
--   'usuario_ejemplo',
--   'Usuario de Ejemplo',
--   100.00
-- );


-- =============================================================================
-- SECCIÓN 8: NOTAS SOBRE MIGRACIONES FUTURAS
-- =============================================================================

/*
  INSTRUCCIONES PARA MIGRACIONES FUTURAS EN SUPABASE:

  1. Crear nueva migración:
     - Usar la interfaz de Supabase CLI: supabase migration new nombre_migracion
     - O crear archivo SQL manualmente en supabase/migrations/

  2. Añadir nuevas tablas:
     - Seguir la convención de nombres en snake_case
     - Incluir created_at y updated_at con timezone
     - Usar UUID como PRIMARY KEY DEFAULT uuid_generate_v4()
     - Añadir comentarios descriptivos
     - Crear índices necesarios
     - Añadir trigger de updated_at
     - Habilitar RLS si corresponde

  3. Añadir nuevas columnas:
     - Usar ALTER TABLE ... ADD COLUMN
     - Incluir valor por defecto cuando sea posible
     - Actualizar registros existentes antes de añadir restricciones NOT NULL

  4. Cambios en RLS:
     - Primero desactivar política existente: DROP POLICY nombre ON tabla;
     - Luego crear nueva política

  5. Buenas prácticas:
     - Siempre hacer backup antes de ejecutar migraciones
     - Probar migraciones en entorno de desarrollo primero
     - Documentar cambios en el changelog del proyecto
     - Evitar eliminar columnas o tablas en producción sin plan de rollback

  6. Ejemplo de migración futura:
     ---------------------------------------------------------------------------
     -- Migración: 20260601_add_video_tags.sql
     -- Descripción: Añade tabla de etiquetas para videos
     ---------------------------------------------------------------------------
     CREATE TABLE video_tags (
       id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
       video_analytics_id UUID NOT NULL REFERENCES video_analytics(id) ON DELETE CASCADE,
       tag VARCHAR(100) NOT NULL,
       created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
     );

     CREATE INDEX idx_video_tags_video_id ON video_tags(video_analytics_id);
     CREATE INDEX idx_video_tags_tag ON video_tags(tag);

     ALTER TABLE video_tags ENABLE ROW LEVEL SECURITY;

     CREATE POLICY "video_tags_select_own" ON video_tags FOR SELECT
       USING (video_analytics_id IN (
         SELECT id FROM video_analytics WHERE user_id = auth.uid()
       ));
     ---------------------------------------------------------------------------
*/


-- =============================================================================
-- FIN DEL ESQUEMA
-- =============================================================================
-- Nota: Este archivo está diseñado para ser ejecutado directamente en el
-- SQL Editor de Supabase. Todas las tablas, índices, funciones, triggers,
-- políticas RLS y vistas se crean en un solo paso.
-- =============================================================================

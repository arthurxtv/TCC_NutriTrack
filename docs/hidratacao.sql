-- Executar no mesmo PostgreSQL usado pela API. Não modifica refeições existentes.
-- Compatível com a migration 20261021120000_adicionar_hidratacao.ts.
BEGIN;

ALTER TABLE public.usuarios ALTER COLUMN peso TYPE numeric USING peso::numeric;
ALTER TABLE public.usuarios ADD COLUMN IF NOT EXISTS meta_agua_ml integer;
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'usuarios_meta_agua_ml_valida'
      AND conrelid = 'public.usuarios'::regclass
  ) THEN
    ALTER TABLE public.usuarios ADD CONSTRAINT usuarios_meta_agua_ml_valida
      CHECK (meta_agua_ml IS NULL OR meta_agua_ml BETWEEN 1 AND 20000);
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS public.registros_agua (
  id serial PRIMARY KEY,
  id_usuario integer NOT NULL REFERENCES public.usuarios(id) ON DELETE CASCADE,
  quantidade_ml integer NOT NULL,
  data_consumo date NOT NULL,
  origem varchar(10) NOT NULL,
  criada_em timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT registros_agua_quantidade_valida CHECK (quantidade_ml BETWEEN 1 AND 10000),
  CONSTRAINT registros_agua_origem_valida CHECK (origem IN ('manual', 'garrafa'))
);
ALTER TABLE public.registros_agua ENABLE ROW LEVEL SECURITY;
CREATE INDEX IF NOT EXISTS registros_agua_usuario_data_idx
  ON public.registros_agua (id_usuario, data_consumo);

COMMIT;

-- Conferência somente de estrutura; não retorna dados de pessoas.
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND ((table_name = 'usuarios' AND column_name = 'meta_agua_ml')
    OR table_name = 'registros_agua')
ORDER BY table_name, ordinal_position;

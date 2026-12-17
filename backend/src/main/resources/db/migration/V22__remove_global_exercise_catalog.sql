-- Não existe mais catálogo global de exercícios: cada usuário cadastra os próprios.
-- Remove as linhas globais (user_id NULL) que nenhuma ficha, registro de treino ou fixação usa.
-- As que já aparecem no histórico ficam no banco, sem aparecer no app, para não apagar treinos
-- (a FK de workout_log e playlist_exercise é ON DELETE CASCADE).
DELETE FROM exercises e
WHERE e.user_id IS NULL
  AND NOT EXISTS (SELECT 1 FROM playlist_exercise pe WHERE pe.exercise_id = e.id)
  AND NOT EXISTS (SELECT 1 FROM workout_log wl WHERE wl.exercise_id = e.id)
  AND NOT EXISTS (SELECT 1 FROM user_pinned_exercises up WHERE up.exercise_id = e.id);

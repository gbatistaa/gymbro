-- O grupo "Pernas" vira "Quadríceps" e entra o grupo "Posterior" no catálogo do app.
-- Exercícios já gravados (do catálogo e do usuário) são renomeados aqui; o catálogo novo vem do front.
UPDATE exercises SET primary_muscle = 'Quadríceps' WHERE primary_muscle = 'Pernas';
UPDATE exercises SET secondary_muscle = 'Quadríceps' WHERE secondary_muscle = 'Pernas';

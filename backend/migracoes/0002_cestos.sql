-- Seção "Cestos" para bancos que já têm catálogo; banco vazio recebe pelo catalogo.ts.
-- Os nomes "cestos-fio-de-malha" e "cesto-sem-alcas" só existiram durante o desenvolvimento.
UPDATE "categorias" SET "ordem" = "ordem" + 1
WHERE "ordem" > (SELECT "ordem" FROM "categorias" WHERE "id" = 'casa')
  AND NOT EXISTS (SELECT 1 FROM "categorias" WHERE "id" IN ('cestos', 'cestos-fio-de-malha'));
--> statement-breakpoint
INSERT INTO "categorias" ("id", "nome", "ordem")
SELECT 'cestos', 'Cestos', "ordem" + 1 FROM "categorias" WHERE "id" = 'casa'
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
-- "Cesto com alças" passa a ser só "Cestos". O que já foi mudado no painel é mantido.
INSERT INTO "produtos" ("id", "nome", "categoria_id", "preco_centavos", "descricao", "ilustracao", "fotos", "fundo", "tamanho", "material", "prazo", "cuidados", "destaque", "ativo", "ordem")
SELECT 'cesto', CASE WHEN "nome" = 'Cesto com alças' THEN 'Cestos' ELSE "nome" END, CASE WHEN "categoria_id" = 'casa' THEN 'cestos' ELSE "categoria_id" END, "preco_centavos", "descricao", "ilustracao", "fotos", "fundo", "tamanho", "material", "prazo", "cuidados", "destaque", "ativo", "ordem"
FROM "produtos" WHERE "id" = 'cesto-com-alcas'
ON CONFLICT ("id") DO NOTHING;
--> statement-breakpoint
INSERT INTO "produto_cores" ("produto_id", "cor_id", "ordem")
SELECT 'cesto', "cor_id", "ordem" FROM "produto_cores" WHERE "produto_id" = 'cesto-com-alcas'
ON CONFLICT DO NOTHING;
--> statement-breakpoint
UPDATE "produtos" SET "nome" = 'Cestos' WHERE "id" = 'cesto' AND "nome" = 'Cesto';
--> statement-breakpoint
UPDATE "produtos" SET "ilustracao" = 'cesto.svg' WHERE "ilustracao" = 'cesto-sem-alcas.svg';
--> statement-breakpoint
UPDATE "produtos" SET "categoria_id" = 'cestos' WHERE "categoria_id" = 'cestos-fio-de-malha';
--> statement-breakpoint
DELETE FROM "produto_cores" WHERE "produto_id" IN ('cesto-com-alcas', 'cesto-sem-alcas');
--> statement-breakpoint
DELETE FROM "produtos" WHERE "id" IN ('cesto-com-alcas', 'cesto-sem-alcas');
--> statement-breakpoint
DELETE FROM "categorias" WHERE "id" = 'cestos-fio-de-malha';

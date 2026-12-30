CREATE TABLE "categorias" (
	"id" text PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"ordem" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "cores" (
	"id" text PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"hex" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "produto_cores" (
	"produto_id" text NOT NULL,
	"cor_id" text NOT NULL,
	"ordem" integer NOT NULL,
	CONSTRAINT "produto_cores_produto_id_cor_id_pk" PRIMARY KEY("produto_id","cor_id")
);
--> statement-breakpoint
CREATE TABLE "produtos" (
	"id" text PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"categoria_id" text NOT NULL,
	"preco_centavos" integer,
	"descricao" text NOT NULL,
	"ilustracao" text NOT NULL,
	"fotos" text[] NOT NULL,
	"fundo" text NOT NULL,
	"tamanho" text NOT NULL,
	"material" text NOT NULL,
	"prazo" text NOT NULL,
	"cuidados" text NOT NULL,
	"destaque" boolean NOT NULL,
	"ativo" boolean DEFAULT true NOT NULL,
	"ordem" integer NOT NULL,
	CONSTRAINT "preco_positivo" CHECK ("produtos"."preco_centavos" > 0)
);
--> statement-breakpoint
ALTER TABLE "produto_cores" ADD CONSTRAINT "produto_cores_produto_id_produtos_id_fk" FOREIGN KEY ("produto_id") REFERENCES "public"."produtos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "produto_cores" ADD CONSTRAINT "produto_cores_cor_id_cores_id_fk" FOREIGN KEY ("cor_id") REFERENCES "public"."cores"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "produtos" ADD CONSTRAINT "produtos_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE no action ON UPDATE no action;
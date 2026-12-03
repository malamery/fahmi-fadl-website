import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
  UPDATE "partners" SET "balance" = 0 WHERE "balance" IS NULL;
  UPDATE "partners" SET "lifetime_points" = 0 WHERE "lifetime_points" IS NULL;
  UPDATE "partners" SET "pending_points" = 0 WHERE "pending_points" IS NULL;
  UPDATE "partners" SET "held_points" = 0 WHERE "held_points" IS NULL;`)
  await db.execute(sql`
   CREATE TYPE "public"."enum_quote_requests_customer_type" AS ENUM('contractor', 'engineering_office', 'individual', 'painter');
  DROP INDEX "points_transactions_reference_idx";
  DROP INDEX "redemptions_reference_idx";
  ALTER TABLE "partners" ALTER COLUMN "balance" SET NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "lifetime_points" SET NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "pending_points" SET NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "held_points" SET NOT NULL;
  ALTER TABLE "quote_requests" ADD COLUMN "customer_type" "enum_quote_requests_customer_type";
  ALTER TABLE "quote_requests" ADD COLUMN "utm_source" varchar;
  ALTER TABLE "quote_requests" ADD COLUMN "utm_medium" varchar;
  ALTER TABLE "quote_requests" ADD COLUMN "utm_campaign" varchar;
  CREATE INDEX "articles_published_at_idx" ON "articles" USING btree ("published_at");
  CREATE INDEX "_articles_v_version_version_published_at_idx" ON "_articles_v" USING btree ("version_published_at");
  CREATE INDEX "products_active_idx" ON "products" USING btree ("active");
  CREATE INDEX "locations_type_idx" ON "locations" USING btree ("type");
  CREATE INDEX "locations_published_idx" ON "locations" USING btree ("published");
  CREATE INDEX "quote_requests_phone_idx" ON "quote_requests" USING btree ("phone");
  CREATE INDEX "quote_requests_utm_source_idx" ON "quote_requests" USING btree ("utm_source");
  CREATE INDEX "quote_requests_status_idx" ON "quote_requests" USING btree ("status");
  CREATE INDEX "status_createdAt_idx" ON "quote_requests" USING btree ("status","created_at");
  CREATE INDEX "partners_phone_idx" ON "partners" USING btree ("phone");
  CREATE INDEX "partners_status_idx" ON "partners" USING btree ("status");
  CREATE INDEX "points_transactions_kind_idx" ON "points_transactions" USING btree ("kind");
  CREATE INDEX "points_transactions_status_idx" ON "points_transactions" USING btree ("status");
  CREATE INDEX "partner_createdAt_idx" ON "points_transactions" USING btree ("partner_id","created_at");
  CREATE INDEX "redemptions_status_idx" ON "redemptions" USING btree ("status");
  CREATE INDEX "partner_createdAt_1_idx" ON "redemptions" USING btree ("partner_id","created_at");
  CREATE INDEX "key_createdAt_idx" ON "rate_limits" USING btree ("key","created_at");
  CREATE UNIQUE INDEX "points_transactions_reference_idx" ON "points_transactions" USING btree ("reference");
  CREATE UNIQUE INDEX "redemptions_reference_idx" ON "redemptions" USING btree ("reference");`)

  // Rows that must not lose their owner: switch the foreign keys from SET NULL
  // (impossible on NOT NULL columns) to RESTRICT, so a delete is refused cleanly.
  await db.execute(sql`
  DO $$
  DECLARE r record;
  BEGIN
    FOR r IN
      SELECT c.conname, c.conrelid::regclass AS tbl, a.attname AS col, c.confrelid::regclass AS ref
      FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
      WHERE c.contype = 'f' AND c.confdeltype = 'n' AND a.attnotnull
        AND c.conrelid::regclass::text IN ('products','points_transactions','redemptions','partner_files')
    LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s(id) ON DELETE RESTRICT', r.tbl, r.conname, r.col, r.ref);
    END LOOP;
  END $$;`)

  // One purchase invoice can be credited once per branch (rejected entries do not count).
  // Created only if existing data has no duplicates, so a deploy can never fail on old rows.
  await db.execute(sql`
  DO $$
  BEGIN
    IF NOT EXISTS (
      SELECT 1 FROM points_transactions
      WHERE kind = 'purchase' AND status <> 'rejected' AND invoice_number IS NOT NULL AND invoice_number <> ''
      GROUP BY invoice_number, COALESCE(location_id, 0) HAVING count(*) > 1
    ) THEN
      CREATE UNIQUE INDEX IF NOT EXISTS "points_transactions_invoice_once_idx"
        ON points_transactions (invoice_number, COALESCE(location_id, 0))
        WHERE kind = 'purchase' AND status <> 'rejected' AND invoice_number IS NOT NULL AND invoice_number <> '';
    ELSE
      RAISE NOTICE 'Duplicate invoices exist: unique invoice index skipped';
    END IF;
  END $$;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`DROP INDEX IF EXISTS "points_transactions_invoice_once_idx";`)
  await db.execute(sql`
  DO $$
  DECLARE r record;
  BEGIN
    FOR r IN
      SELECT c.conname, c.conrelid::regclass AS tbl, a.attname AS col, c.confrelid::regclass AS ref
      FROM pg_constraint c
      JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = c.conkey[1]
      WHERE c.contype = 'f' AND c.confdeltype = 'r'
        AND c.conrelid::regclass::text IN ('products','points_transactions','redemptions','partner_files')
    LOOP
      EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.tbl, r.conname);
      EXECUTE format('ALTER TABLE %s ADD CONSTRAINT %I FOREIGN KEY (%I) REFERENCES %s(id) ON DELETE SET NULL', r.tbl, r.conname, r.col, r.ref);
    END LOOP;
  END $$;`)
  await db.execute(sql`
   DROP INDEX "articles_published_at_idx";
  DROP INDEX "_articles_v_version_version_published_at_idx";
  DROP INDEX "products_active_idx";
  DROP INDEX "locations_type_idx";
  DROP INDEX "locations_published_idx";
  DROP INDEX "quote_requests_phone_idx";
  DROP INDEX "quote_requests_utm_source_idx";
  DROP INDEX "quote_requests_status_idx";
  DROP INDEX "status_createdAt_idx";
  DROP INDEX "partners_phone_idx";
  DROP INDEX "partners_status_idx";
  DROP INDEX "points_transactions_kind_idx";
  DROP INDEX "points_transactions_status_idx";
  DROP INDEX "partner_createdAt_idx";
  DROP INDEX "redemptions_status_idx";
  DROP INDEX "partner_createdAt_1_idx";
  DROP INDEX "key_createdAt_idx";
  DROP INDEX "points_transactions_reference_idx";
  DROP INDEX "redemptions_reference_idx";
  ALTER TABLE "partners" ALTER COLUMN "balance" DROP NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "lifetime_points" DROP NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "pending_points" DROP NOT NULL;
  ALTER TABLE "partners" ALTER COLUMN "held_points" DROP NOT NULL;
  CREATE INDEX "points_transactions_reference_idx" ON "points_transactions" USING btree ("reference");
  CREATE INDEX "redemptions_reference_idx" ON "redemptions" USING btree ("reference");
  ALTER TABLE "quote_requests" DROP COLUMN "customer_type";
  ALTER TABLE "quote_requests" DROP COLUMN "utm_source";
  ALTER TABLE "quote_requests" DROP COLUMN "utm_medium";
  ALTER TABLE "quote_requests" DROP COLUMN "utm_campaign";
  DROP TYPE "public"."enum_quote_requests_customer_type";`)
}

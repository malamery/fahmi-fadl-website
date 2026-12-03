import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."_locales" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_pages_blocks_hero_pattern" AS ENUM('navy', 'teal', 'none');
  CREATE TYPE "public"."enum_pages_blocks_stats_items_metric" AS ENUM('custom', 'founded', 'branches', 'agents', 'families');
  CREATE TYPE "public"."enum_pages_blocks_families_list_variant" AS ENUM('list', 'cards');
  CREATE TYPE "public"."enum_pages_blocks_articles_index_audience" AS ENUM('all', 'public', 'technicians');
  CREATE TYPE "public"."enum_pages_blocks_cta_pattern" AS ENUM('navy', 'teal', 'none');
  CREATE TYPE "public"."enum_pages_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum_pages_blocks_cards_items_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum_pages_blocks_cards_columns" AS ENUM('1', '2', '3');
  CREATE TYPE "public"."enum_pages_blocks_loyalty_program_show" AS ENUM('intro', 'types', 'steps', 'earning', 'tiers', 'rewards', 'faq', 'terms');
  CREATE TYPE "public"."enum_pages_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_blocks_hero_pattern" AS ENUM('navy', 'teal', 'none');
  CREATE TYPE "public"."enum__pages_v_blocks_stats_items_metric" AS ENUM('custom', 'founded', 'branches', 'agents', 'families');
  CREATE TYPE "public"."enum__pages_v_blocks_families_list_variant" AS ENUM('list', 'cards');
  CREATE TYPE "public"."enum__pages_v_blocks_articles_index_audience" AS ENUM('all', 'public', 'technicians');
  CREATE TYPE "public"."enum__pages_v_blocks_cta_pattern" AS ENUM('navy', 'teal', 'none');
  CREATE TYPE "public"."enum__pages_v_blocks_rich_text_width" AS ENUM('narrow', 'wide');
  CREATE TYPE "public"."enum__pages_v_blocks_cards_items_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum__pages_v_blocks_cards_columns" AS ENUM('1', '2', '3');
  CREATE TYPE "public"."enum__pages_v_blocks_loyalty_program_show" AS ENUM('intro', 'types', 'steps', 'earning', 'tiers', 'rewards', 'faq', 'terms');
  CREATE TYPE "public"."enum__pages_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__pages_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_articles_review_status" AS ENUM('draft', 'review', 'approved');
  CREATE TYPE "public"."enum_articles_audience" AS ENUM('public', 'technicians');
  CREATE TYPE "public"."enum_articles_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_version_review_status" AS ENUM('draft', 'review', 'approved');
  CREATE TYPE "public"."enum__articles_v_version_audience" AS ENUM('public', 'technicians');
  CREATE TYPE "public"."enum__articles_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__articles_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_product_families_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum_product_families_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__product_families_v_version_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum__product_families_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__product_families_v_published_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_products_pack_sizes_unit" AS ENUM('L', 'gal', 'kg', 'drum');
  CREATE TYPE "public"."enum_surfaces_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum_documents_kind" AS ENUM('dataSheet', 'safetySheet', 'certificate', 'agency', 'catalogue');
  CREATE TYPE "public"."enum_locations_type" AS ENUM('hq', 'branch', 'agent', 'upcoming');
  CREATE TYPE "public"."enum_quote_requests_partner_role" AS ENUM('own', 'referral');
  CREATE TYPE "public"."enum_quote_requests_preferred_channel" AS ENUM('whatsapp', 'call', 'email');
  CREATE TYPE "public"."enum_quote_requests_status" AS ENUM('new', 'contacted', 'quoted', 'won', 'lost', 'spam');
  CREATE TYPE "public"."enum_quote_requests_notification" AS ENUM('pending', 'sent', 'failed', 'skipped');
  CREATE TYPE "public"."enum_partners_partner_type" AS ENUM('painter', 'contractor', 'engineering_office');
  CREATE TYPE "public"."enum_partners_status" AS ENUM('pending', 'active', 'suspended');
  CREATE TYPE "public"."enum_partners_locale" AS ENUM('ar', 'en');
  CREATE TYPE "public"."enum_points_transactions_kind" AS ENUM('purchase', 'signup', 'referral', 'customer_referral', 'bonus', 'adjustment', 'redemption', 'reversal');
  CREATE TYPE "public"."enum_points_transactions_status" AS ENUM('pending', 'approved', 'rejected');
  CREATE TYPE "public"."enum_points_transactions_source" AS ENUM('staff', 'partner', 'system');
  CREATE TYPE "public"."enum_partner_files_kind" AS ENUM('receipt', 'registry', 'other');
  CREATE TYPE "public"."enum_redemptions_status" AS ENUM('requested', 'approved', 'ready', 'fulfilled', 'rejected', 'cancelled');
  CREATE TYPE "public"."enum_users_role" AS ENUM('admin', 'editor', 'sales');
  CREATE TYPE "public"."enum_redirects_to_type" AS ENUM('reference', 'custom');
  CREATE TYPE "public"."enum_redirects_type" AS ENUM('301', '302');
  CREATE TYPE "public"."enum_payload_jobs_log_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_payload_jobs_log_state" AS ENUM('failed', 'succeeded');
  CREATE TYPE "public"."enum_payload_jobs_task_slug" AS ENUM('inline', 'schedulePublish');
  CREATE TYPE "public"."enum_site_settings_social_platform" AS ENUM('facebook', 'instagram', 'x', 'tiktok', 'youtube', 'snapchat', 'linkedin', 'telegram');
  CREATE TYPE "public"."enum_site_settings_seo_business_type" AS ENUM('HomeAndConstructionBusiness', 'HardwareStore', 'Store', 'LocalBusiness');
  CREATE TYPE "public"."enum_header_nav_menu" AS ENUM('none', 'families');
  CREATE TYPE "public"."enum_footer_columns_source" AS ENUM('custom', 'branches', 'agents', 'families');
  CREATE TYPE "public"."enum_loyalty_settings_steps_icon" AS ENUM('interior', 'exterior', 'bathrooms', 'wood', 'marine', 'roads', 'coverage', 'drying', 'datasheet', 'catalog', 'supply', 'distribution', 'quotation', 'clients', 'phone', 'location');
  CREATE TYPE "public"."enum_loyalty_settings_partner_types_key" AS ENUM('painter', 'contractor', 'engineering_office');
  CREATE TYPE "public"."enum_loyalty_settings_rules_tiers_color" AS ENUM('bronze', 'silver', 'gold', 'teal', 'navy');
  CREATE TYPE "public"."enum_loyalty_settings_rules_basis" AS ENUM('amount', 'litres');
  CREATE TYPE "public"."enum_loyalty_settings_rules_customer_referral_mode" AS ENUM('percent', 'fixed');
  CREATE TABLE "pages_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"primary_cta_href" varchar,
  	"secondary_cta_href" varchar,
  	"pattern" "enum_pages_blocks_hero_pattern" DEFAULT 'navy',
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_hero_locales" (
  	"eyebrow" varchar,
  	"title" varchar,
  	"subtitle" varchar,
  	"primary_cta_label" varchar,
  	"secondary_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"metric" "enum_pages_blocks_stats_items_metric" DEFAULT 'custom',
  	"value" varchar
  );
  
  CREATE TABLE "pages_blocks_stats_items_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_families_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"variant" "enum_pages_blocks_families_list_variant" DEFAULT 'list',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_families_list_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_surface_finder" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"anchor" varchar DEFAULT 'finder',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_surface_finder_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_calculator_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_network_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_network_map_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_locations_directory" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"show_filters" boolean DEFAULT true,
  	"show_nearest" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_steps_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_steps_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_feature_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_feature_tags_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_feature_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_latest_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"limit" numeric DEFAULT 3,
  	"link_href" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_latest_articles_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_articles_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"audience" "enum_pages_blocks_articles_index_audience" DEFAULT 'all',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"pattern" "enum_pages_blocks_cta_pattern" DEFAULT 'teal',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cta_locales" (
  	"heading" varchar,
  	"body" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"width" "enum_pages_blocks_rich_text_width" DEFAULT 'narrow',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_rich_text_locales" (
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_pages_blocks_cards_items_icon",
  	"link_href" varchar
  );
  
  CREATE TABLE "pages_blocks_cards_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"columns" "enum_pages_blocks_cards_columns" DEFAULT '3',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_cards_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline_items_locales" (
  	"label" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_timeline_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_checklist_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_checklist_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_checklist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_checklist_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_definitions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_definitions_items_locales" (
  	"term" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_definitions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_definitions_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_documents_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_media_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_quote_form_project_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_quote_form_project_types_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_quote_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_technician_form_specialties" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_technician_form_specialties_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_technician_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_technician_form_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"privacy_note" varchar,
  	"disclaimer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages_blocks_loyalty_program_show" (
  	"order" integer NOT NULL,
  	"parent_id" varchar NOT NULL,
  	"value" "enum_pages_blocks_loyalty_program_show",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "pages_blocks_loyalty_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"show_qr" boolean DEFAULT true,
  	"show_printable_list" boolean DEFAULT true,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_contact_details_locales" (
  	"heading" varchar,
  	"quote_note" varchar,
  	"qr_title" varchar,
  	"qr_text" varchar,
  	"printable_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "pages" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"show_header" boolean DEFAULT true,
  	"meta_canonical" varchar,
  	"meta_no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_pages_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "pages_locales" (
  	"title" varchar,
  	"intro" varchar,
  	"last_updated" varchar,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "pages_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "_pages_v_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"primary_cta_href" varchar,
  	"secondary_cta_href" varchar,
  	"pattern" "enum__pages_v_blocks_hero_pattern" DEFAULT 'navy',
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_hero_locales" (
  	"eyebrow" varchar,
  	"title" varchar,
  	"subtitle" varchar,
  	"primary_cta_label" varchar,
  	"secondary_cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_stats_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"metric" "enum__pages_v_blocks_stats_items_metric" DEFAULT 'custom',
  	"value" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_stats_items_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_stats" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_families_list" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"variant" "enum__pages_v_blocks_families_list_variant" DEFAULT 'list',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_families_list_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_surface_finder" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"anchor" varchar DEFAULT 'finder',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_surface_finder_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_calculator" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_calculator_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_network_map" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_network_map_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_locations_directory" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_filters" boolean DEFAULT true,
  	"show_nearest" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_steps_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_feature_tags" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_tags_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_feature" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"link_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_feature_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_latest_articles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"limit" numeric DEFAULT 3,
  	"link_href" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_latest_articles_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_articles_index" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"audience" "enum__pages_v_blocks_articles_index_audience" DEFAULT 'all',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"primary_href" varchar,
  	"secondary_href" varchar,
  	"pattern" "enum__pages_v_blocks_cta_pattern" DEFAULT 'teal',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cta_locales" (
  	"heading" varchar,
  	"body" varchar,
  	"primary_label" varchar,
  	"secondary_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"width" "enum__pages_v_blocks_rich_text_width" DEFAULT 'narrow',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_rich_text_locales" (
  	"content" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_cards_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum__pages_v_blocks_cards_items_icon",
  	"link_href" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cards_items_locales" (
  	"title" varchar,
  	"body" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_cards" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"columns" "enum__pages_v_blocks_cards_columns" DEFAULT '3',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_cards_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_items_locales" (
  	"label" varchar,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_timeline" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_timeline_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_checklist_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_checklist_items_locales" (
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_checklist" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_checklist_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_definitions_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_definitions_items_locales" (
  	"term" varchar,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_definitions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_definitions_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_documents" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_documents_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"empty_text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_media" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_media_locales" (
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_quote_form_project_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_quote_form_project_types_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_quote_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_technician_form_specialties" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_technician_form_specialties_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_technician_form" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_technician_form_locales" (
  	"heading" varchar,
  	"intro" varchar,
  	"privacy_note" varchar,
  	"disclaimer" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_loyalty_program_show" (
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"value" "enum__pages_v_blocks_loyalty_program_show",
  	"id" serial PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "_pages_v_blocks_loyalty_program" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"show_qr" boolean DEFAULT true,
  	"show_printable_list" boolean DEFAULT true,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_contact_details_locales" (
  	"heading" varchar,
  	"quote_note" varchar,
  	"qr_title" varchar,
  	"qr_text" varchar,
  	"printable_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_show_header" boolean DEFAULT true,
  	"version_meta_canonical" varchar,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__pages_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__pages_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_pages_v_locales" (
  	"version_title" varchar,
  	"version_intro" varchar,
  	"version_last_updated" varchar,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_pages_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer,
  	"documents_id" integer
  );
  
  CREATE TABLE "articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"cover_id" integer,
  	"review_status" "enum_articles_review_status" DEFAULT 'draft',
  	"audience" "enum_articles_audience" DEFAULT 'public',
  	"published_at" timestamp(3) with time zone,
  	"reading_time" numeric,
  	"meta_canonical" varchar,
  	"meta_no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_articles_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "articles_locales" (
  	"title" varchar,
  	"excerpt" varchar,
  	"body" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_articles_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_cover_id" integer,
  	"version_review_status" "enum__articles_v_version_review_status" DEFAULT 'draft',
  	"version_audience" "enum__articles_v_version_audience" DEFAULT 'public',
  	"version_published_at" timestamp(3) with time zone,
  	"version_reading_time" numeric,
  	"version_meta_canonical" varchar,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__articles_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__articles_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_articles_v_locales" (
  	"version_title" varchar,
  	"version_excerpt" varchar,
  	"version_body" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_wide_url" varchar,
  	"sizes_wide_width" numeric,
  	"sizes_wide_height" numeric,
  	"sizes_wide_mime_type" varchar,
  	"sizes_wide_filesize" numeric,
  	"sizes_wide_filename" varchar,
  	"sizes_og_url" varchar,
  	"sizes_og_width" numeric,
  	"sizes_og_height" numeric,
  	"sizes_og_mime_type" varchar,
  	"sizes_og_filesize" numeric,
  	"sizes_og_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"caption" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "product_families" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"slug" varchar,
  	"order" numeric DEFAULT 0,
  	"icon" "enum_product_families_icon",
  	"image_id" integer,
  	"meta_canonical" varchar,
  	"meta_no_index" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"_status" "enum_product_families_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "product_families_locales" (
  	"name" varchar,
  	"summary" varchar,
  	"description" jsonb,
  	"meta_title" varchar,
  	"meta_description" varchar,
  	"meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "product_families_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"surfaces_id" integer,
  	"product_families_id" integer
  );
  
  CREATE TABLE "_product_families_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_slug" varchar,
  	"version_order" numeric DEFAULT 0,
  	"version_icon" "enum__product_families_v_version_icon",
  	"version_image_id" integer,
  	"version_meta_canonical" varchar,
  	"version_meta_no_index" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version__status" "enum__product_families_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__product_families_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_product_families_v_locales" (
  	"version_name" varchar,
  	"version_summary" varchar,
  	"version_description" jsonb,
  	"version_meta_title" varchar,
  	"version_meta_description" varchar,
  	"version_meta_image_id" integer,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_product_families_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"surfaces_id" integer,
  	"product_families_id" integer
  );
  
  CREATE TABLE "products_pack_sizes" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"size" varchar NOT NULL,
  	"unit" "enum_products_pack_sizes_unit" DEFAULT 'L'
  );
  
  CREATE TABLE "products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"family_id" integer NOT NULL,
  	"code" varchar,
  	"data_sheet_id" integer,
  	"image_id" integer,
  	"order" numeric DEFAULT 0,
  	"active" boolean DEFAULT true,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "products_locales" (
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"finishes" varchar,
  	"availability_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "surfaces" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"icon" "enum_surfaces_icon",
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "surfaces_locales" (
  	"label" varchar NOT NULL,
  	"hint" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "surfaces_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"product_families_id" integer
  );
  
  CREATE TABLE "documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"kind" "enum_documents_kind" DEFAULT 'dataSheet' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric
  );
  
  CREATE TABLE "documents_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "locations_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar NOT NULL
  );
  
  CREATE TABLE "locations_phones_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations_hours" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "locations_hours_locales" (
  	"days" varchar NOT NULL,
  	"time" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "locations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"type" "enum_locations_type" DEFAULT 'branch' NOT NULL,
  	"slug" varchar NOT NULL,
  	"order" numeric DEFAULT 0,
  	"published" boolean DEFAULT true,
  	"whatsapp" varchar,
  	"email" varchar,
  	"notify_leads" boolean DEFAULT false,
  	"geo_lat" numeric,
  	"geo_lng" numeric,
  	"maps_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "locations_locales" (
  	"name" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"address" varchar,
  	"notes" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "quote_requests_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"family_id" integer,
  	"label" varchar
  );
  
  CREATE TABLE "quote_requests" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar NOT NULL,
  	"locale" varchar,
  	"ip_hash" varchar,
  	"partner_id" integer,
  	"partner_role" "enum_quote_requests_partner_role",
  	"project_name" varchar,
  	"sale_amount" numeric,
  	"sale_litres" numeric,
  	"sale_invoice" varchar,
  	"reward_entry_id" integer,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"email" varchar,
  	"city" varchar NOT NULL,
  	"project_type" varchar,
  	"preferred_channel" "enum_quote_requests_preferred_channel",
  	"details" varchar,
  	"notes" varchar,
  	"location_id" integer,
  	"source_path" varchar,
  	"status" "enum_quote_requests_status" DEFAULT 'new' NOT NULL,
  	"notification" "enum_quote_requests_notification" DEFAULT 'pending',
  	"assigned_to_id" integer,
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partners_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "partners" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"display_name" varchar,
  	"partner_type" "enum_partners_partner_type" DEFAULT 'painter' NOT NULL,
  	"company_name" varchar,
  	"registry_number" varchar,
  	"position" varchar,
  	"team_size" numeric,
  	"company_website" varchar,
  	"about" varchar,
  	"verified" boolean DEFAULT false,
  	"name" varchar NOT NULL,
  	"phone" varchar NOT NULL,
  	"city" varchar NOT NULL,
  	"branch_id" integer,
  	"experience_years" numeric,
  	"status" "enum_partners_status" DEFAULT 'pending' NOT NULL,
  	"member_code" varchar,
  	"tier_key" varchar,
  	"balance" numeric DEFAULT 0,
  	"lifetime_points" numeric DEFAULT 0,
  	"pending_points" numeric DEFAULT 0,
  	"held_points" numeric DEFAULT 0,
  	"referred_by_id" integer,
  	"consent_at" timestamp(3) with time zone,
  	"locale" "enum_partners_locale" DEFAULT 'ar',
  	"internal_notes" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar,
  	"username" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "partners_texts" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer NOT NULL,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"text" varchar
  );
  
  CREATE TABLE "points_transactions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"partner_id" integer NOT NULL,
  	"kind" "enum_points_transactions_kind" DEFAULT 'purchase' NOT NULL,
  	"status" "enum_points_transactions_status" DEFAULT 'approved' NOT NULL,
  	"points" numeric,
  	"invoice_number" varchar,
  	"invoice_date" timestamp(3) with time zone,
  	"amount" numeric,
  	"litres" numeric,
  	"location_id" integer,
  	"receipt_id" integer,
  	"note" varchar,
  	"internal_note" varchar,
  	"source" "enum_points_transactions_source",
  	"referred_partner_id" integer,
  	"quote_id" integer,
  	"redemption_id" integer,
  	"reviewed_by_id" integer,
  	"reviewed_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "partner_files" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"partner_id" integer NOT NULL,
  	"kind" "enum_partner_files_kind" DEFAULT 'receipt',
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar
  );
  
  CREATE TABLE "rewards" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"points_cost" numeric NOT NULL,
  	"min_tier" varchar,
  	"stock" numeric,
  	"active" boolean DEFAULT true,
  	"order" numeric DEFAULT 0,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "rewards_locales" (
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "redemptions" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"reference" varchar,
  	"partner_id" integer NOT NULL,
  	"reward_id" integer NOT NULL,
  	"points_cost" numeric,
  	"pickup_location_id" integer,
  	"status" "enum_redemptions_status" DEFAULT 'requested' NOT NULL,
  	"note" varchar,
  	"staff_note" varchar,
  	"internal_notes" varchar,
  	"decided_by_id" integer,
  	"decided_at" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"role" "enum_users_role" DEFAULT 'editor' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "rate_limits" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"from" varchar NOT NULL,
  	"to_type" "enum_redirects_to_type" DEFAULT 'reference',
  	"to_url" varchar,
  	"type" "enum_redirects_type" NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "redirects_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"product_families_id" integer,
  	"articles_id" integer
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_jobs_log" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"executed_at" timestamp(3) with time zone NOT NULL,
  	"completed_at" timestamp(3) with time zone NOT NULL,
  	"task_slug" "enum_payload_jobs_log_task_slug" NOT NULL,
  	"task_i_d" varchar NOT NULL,
  	"input" jsonb,
  	"output" jsonb,
  	"state" "enum_payload_jobs_log_state" NOT NULL,
  	"error" jsonb
  );
  
  CREATE TABLE "payload_jobs" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"input" jsonb,
  	"completed_at" timestamp(3) with time zone,
  	"total_tried" numeric DEFAULT 0,
  	"has_error" boolean DEFAULT false,
  	"error" jsonb,
  	"task_slug" "enum_payload_jobs_task_slug",
  	"queue" varchar DEFAULT 'default',
  	"wait_until" timestamp(3) with time zone,
  	"processing" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"pages_id" integer,
  	"articles_id" integer,
  	"media_id" integer,
  	"product_families_id" integer,
  	"products_id" integer,
  	"surfaces_id" integer,
  	"documents_id" integer,
  	"locations_id" integer,
  	"quote_requests_id" integer,
  	"partners_id" integer,
  	"points_transactions_id" integer,
  	"partner_files_id" integer,
  	"rewards_id" integer,
  	"redemptions_id" integer,
  	"users_id" integer,
  	"rate_limits_id" integer,
  	"redirects_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"partners_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "site_settings_social" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_site_settings_social_platform" NOT NULL,
  	"url" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_seo_exclude_from_sitemap" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"path" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_lead_recipients" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"founded_year" numeric,
  	"logo_id" integer,
  	"logo_dark_id" integer,
  	"quote_path" varchar DEFAULT '/quote',
  	"privacy_path" varchar DEFAULT '/privacy',
  	"phone" varchar,
  	"whatsapp" varchar,
  	"email" varchar,
  	"registry_number" varchar,
  	"seo_og_image_id" integer,
  	"seo_allow_indexing" boolean DEFAULT true,
  	"seo_google_verification" varchar,
  	"seo_bing_verification" varchar,
  	"seo_twitter_handle" varchar,
  	"seo_business_type" "enum_site_settings_seo_business_type" DEFAULT 'HomeAndConstructionBusiness',
  	"english_enabled" boolean DEFAULT false,
  	"analytics_vercel" boolean DEFAULT true,
  	"analytics_ga_measurement_id" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "site_settings_locales" (
  	"site_name" varchar NOT NULL,
  	"short_name" varchar,
  	"tagline" varchar,
  	"whatsapp_message" varchar,
  	"address" varchar,
  	"hours" varchar,
  	"seo_title_template" varchar,
  	"seo_default_title" varchar,
  	"seo_default_description" varchar,
  	"seo_keywords" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "header_nav" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL,
  	"menu" "enum_header_nav_menu" DEFAULT 'none'
  );
  
  CREATE TABLE "header_nav_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "header_products_menu_footer" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar NOT NULL
  );
  
  CREATE TABLE "header_products_menu_footer_locales" (
  	"label" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "header" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"cta_href" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "header_locales" (
  	"cta_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "footer_columns_links" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"href" varchar
  );
  
  CREATE TABLE "footer_columns_links_locales" (
  	"label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "footer_columns" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"source" "enum_footer_columns_source" DEFAULT 'custom'
  );
  
  CREATE TABLE "footer_columns_locales" (
  	"title" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "footer" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "footer_locales" (
  	"about" varchar,
  	"bottom_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_common" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_common_locales" (
  	"skip_to_content" varchar,
  	"home" varchar,
  	"read_more" varchar,
  	"minutes_read" varchar,
  	"under_update" varchar,
  	"image_pending" varchar,
  	"open_in_maps" varchar,
  	"copy" varchar,
  	"copied" varchar,
  	"share" varchar,
  	"print" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"address" varchar,
  	"hours" varchar,
  	"close" varchar,
  	"menu" varchar,
  	"search" varchar,
  	"search_placeholder" varchar,
  	"no_results" varchar,
  	"theme" varchar,
  	"theme_light" varchar,
  	"theme_dark" varchar,
  	"theme_system" varchar,
  	"font_size" varchar,
  	"font_smaller" varchar,
  	"font_larger" varchar,
  	"whatsapp" varchar,
  	"quote_cta" varchar,
  	"other_language" varchar,
  	"draft_badge" varchar,
  	"preview_banner" varchar,
  	"exit_preview" varchar,
  	"not_found_title" varchar,
  	"not_found_body" varchar,
  	"back_home" varchar,
  	"copyright" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_order_list" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_order_list_locales" (
  	"title" varchar,
  	"open" varchar,
  	"empty" varchar,
  	"add" varchar,
  	"added" varchar,
  	"remove" varchar,
  	"checkout" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_products" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_products_locales" (
  	"inquire" varchar,
  	"inquire_message" varchar,
  	"typical_uses" varchar,
  	"items_title" varchar,
  	"items_empty" varchar,
  	"item" varchar,
  	"code" varchar,
  	"packs" varchar,
  	"data_sheet" varchar,
  	"data_sheet_note" varchar,
  	"download" varchar,
  	"other_families" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_finder" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_finder_locales" (
  	"result_title" varchar,
  	"choose_prompt" varchar,
  	"confirm_note" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_calculator" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_calculator_locales" (
  	"area" varchar,
  	"coats" varchar,
  	"openings" varchar,
  	"coverage" varchar,
  	"coverage_hint" varchar,
  	"calculate" varchar,
  	"result" varchar,
  	"result_detail" varchar,
  	"disclaimer" varchar,
  	"err_area_required" varchar,
  	"err_area_invalid" varchar,
  	"err_coats_invalid" varchar,
  	"err_openings_invalid" varchar,
  	"err_openings_too_large" varchar,
  	"err_coverage_required" varchar,
  	"err_coverage_invalid" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_locations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_locations_locales" (
  	"filter_by_city" varchar,
  	"all" varchar,
  	"nearest" varchar,
  	"locating" varchar,
  	"nearest_result" varchar,
  	"nearest_error" varchar,
  	"print_list" varchar,
  	"hq" varchar,
  	"branch" varchar,
  	"agent" varchar,
  	"upcoming" varchar,
  	"branches_heading" varchar,
  	"agents_heading" varchar,
  	"choose" varchar,
  	"branches_page" varchar,
  	"address_pending" varchar,
  	"phone_pending" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_quote" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_quote_locales" (
  	"step_items" varchar,
  	"step_project" varchar,
  	"step_city" varchar,
  	"step_contact" varchar,
  	"step_review" varchar,
  	"step_of" varchar,
  	"choose_families" varchar,
  	"details" varchar,
  	"details_hint" varchar,
  	"project_type" varchar,
  	"city" varchar,
  	"city_other" varchar,
  	"city_other_placeholder" varchar,
  	"name" varchar,
  	"phone" varchar,
  	"email" varchar,
  	"channel" varchar,
  	"channel_whatsapp" varchar,
  	"channel_call" varchar,
  	"channel_email" varchar,
  	"notes" varchar,
  	"honeypot" varchar,
  	"privacy_note" varchar,
  	"next" varchar,
  	"back" varchar,
  	"edit" varchar,
  	"submit" varchar,
  	"submitting" varchar,
  	"success_title" varchar,
  	"success_body" varchar,
  	"reference" varchar,
  	"send_whatsapp" varchar,
  	"new_request" varchar,
  	"err_required" varchar,
  	"err_invalid_phone" varchar,
  	"err_invalid_email" varchar,
  	"err_items_required" varchar,
  	"err_too_long" varchar,
  	"err_rate_limited" varchar,
  	"err_server" varchar,
  	"summary_reference" varchar,
  	"summary_name" varchar,
  	"summary_city" varchar,
  	"summary_project" varchar,
  	"summary_items" varchar,
  	"summary_details" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_technician" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_technician_locales" (
  	"name" varchar,
  	"phone" varchar,
  	"city" varchar,
  	"specialties" varchar,
  	"experience" varchar,
  	"consent" varchar,
  	"submit" varchar,
  	"success" varchar,
  	"err_consent_required" varchar,
  	"password" varchar,
  	"password_hint" varchar,
  	"branch" varchar,
  	"branch_none" varchar,
  	"referral" varchar,
  	"success_title" varchar,
  	"success_body" varchar,
  	"go_login" varchar,
  	"have_account" varchar,
  	"err_phone_taken" varchar,
  	"err_password_short" varchar,
  	"err_referral_unknown" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_loyalty" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_loyalty_locales" (
  	"nav_account" varchar,
  	"nav_login" varchar,
  	"preview_note" varchar,
  	"join" varchar,
  	"prelaunch_note" varchar,
  	"earn_amount" varchar,
  	"earn_litres" varchar,
  	"welcome_bonus" varchar,
  	"referral_bonus" varchar,
  	"tiers_title" varchar,
  	"tier_from" varchar,
  	"tier_multiplier" varchar,
  	"rewards_title" varchar,
  	"points_short" varchar,
  	"faq_title" varchar,
  	"terms_title" varchar,
  	"login_title" varchar,
  	"login_intro" varchar,
  	"phone" varchar,
  	"password" varchar,
  	"login_submit" varchar,
  	"no_account" varchar,
  	"signup_link" varchar,
  	"forgot" varchar,
  	"forgot_default" varchar,
  	"err_invalid_login" varchar,
  	"err_locked" varchar,
  	"err_suspended" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_account" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_account_locales" (
  	"tab_overview" varchar,
  	"tab_rewards" varchar,
  	"tab_activity" varchar,
  	"tab_profile" varchar,
  	"logout" varchar,
  	"hello" varchar,
  	"member_code" varchar,
  	"show_at_counter" varchar,
  	"balance" varchar,
  	"available" varchar,
  	"pending_points" varchar,
  	"held_points" varchar,
  	"lifetime" varchar,
  	"tier" varchar,
  	"next_tier" varchar,
  	"top_tier" varchar,
  	"pending_title" varchar,
  	"pending_body" varchar,
  	"claim_title" varchar,
  	"claim_intro" varchar,
  	"invoice_number" varchar,
  	"invoice_date" varchar,
  	"branch" varchar,
  	"choose_branch" varchar,
  	"amount" varchar,
  	"litres" varchar,
  	"receipt" varchar,
  	"receipt_hint" varchar,
  	"note" varchar,
  	"claim_submit" varchar,
  	"claim_success" varchar,
  	"err_duplicate_invoice" varchar,
  	"err_date_out_of_range" varchar,
  	"err_file_too_large" varchar,
  	"err_file_type" varchar,
  	"err_invalid_number" varchar,
  	"rewards_empty" varchar,
  	"redeem" varchar,
  	"redeem_confirm" varchar,
  	"pickup_at" varchar,
  	"redeem_success" varchar,
  	"need_more" varchar,
  	"tier_locked" varchar,
  	"out_of_stock" varchar,
  	"err_insufficient_points" varchar,
  	"requests_title" varchar,
  	"cancel_request" varchar,
  	"status_requested" varchar,
  	"status_approved" varchar,
  	"status_ready" varchar,
  	"status_fulfilled" varchar,
  	"status_rejected" varchar,
  	"status_cancelled" varchar,
  	"activity_empty" varchar,
  	"kind_purchase" varchar,
  	"kind_signup" varchar,
  	"kind_referral" varchar,
  	"kind_bonus" varchar,
  	"kind_adjustment" varchar,
  	"kind_redemption" varchar,
  	"kind_reversal" varchar,
  	"tx_pending" varchar,
  	"tx_rejected" varchar,
  	"invite_title" varchar,
  	"invite_body" varchar,
  	"invite_message" varchar,
  	"profile_title" varchar,
  	"email_optional" varchar,
  	"save" varchar,
  	"saved" varchar,
  	"password_title" varchar,
  	"current_password" varchar,
  	"new_password" varchar,
  	"confirm_password" varchar,
  	"password_changed" varchar,
  	"err_wrong_password" varchar,
  	"err_password_mismatch" varchar,
  	"err_unauthorized" varchar,
  	"err_disabled" varchar,
  	"err_not_allowed" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_partner" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_partner_locales" (
  	"type_title" varchar,
  	"type_painter" varchar,
  	"type_contractor" varchar,
  	"type_engineering_office" varchar,
  	"business_section" varchar,
  	"contact_section" varchar,
  	"company_name" varchar,
  	"registry" varchar,
  	"position" varchar,
  	"team_size" varchar,
  	"service_areas" varchar,
  	"service_areas_hint" varchar,
  	"company_website" varchar,
  	"about" varchar,
  	"contact_name" varchar,
  	"work_types" varchar,
  	"err_type_closed" varchar,
  	"err_invalid_url" varchar,
  	"tab_orders" varchar,
  	"order_title" varchar,
  	"order_intro" varchar,
  	"project_name" varchar,
  	"order_success" varchar,
  	"refer_title" varchar,
  	"refer_intro" varchar,
  	"customer_name" varchar,
  	"customer_phone" varchar,
  	"customer_consent" varchar,
  	"refer_submit" varchar,
  	"refer_success" varchar,
  	"err_self_referral" varchar,
  	"err_already_referred" varchar,
  	"link_title" varchar,
  	"link_body" varchar,
  	"link_message" varchar,
  	"list_title" varchar,
  	"list_empty" varchar,
  	"role_own" varchar,
  	"role_referral" varchar,
  	"qstatus_new" varchar,
  	"qstatus_contacted" varchar,
  	"qstatus_quoted" varchar,
  	"qstatus_won" varchar,
  	"qstatus_lost" varchar,
  	"referral_percent" varchar,
  	"referral_fixed" varchar,
  	"types_title" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "ui_articles" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ui_articles_locales" (
  	"in_this_article" varchar,
  	"all_tips" varchar,
  	"empty" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "loyalty_settings_steps" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"icon" "enum_loyalty_settings_steps_icon"
  );
  
  CREATE TABLE "loyalty_settings_steps_locales" (
  	"title" varchar NOT NULL,
  	"text" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "loyalty_settings_faq" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "loyalty_settings_faq_locales" (
  	"question" varchar NOT NULL,
  	"answer" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "loyalty_settings_partner_types" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" "enum_loyalty_settings_partner_types_key" NOT NULL,
  	"enabled" boolean DEFAULT true,
  	"multiplier" numeric DEFAULT 1,
  	"signup_bonus" numeric
  );
  
  CREATE TABLE "loyalty_settings_partner_types_locales" (
  	"name" varchar NOT NULL,
  	"description" varchar,
  	"benefits" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "loyalty_settings_rules_tiers" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"min_points" numeric NOT NULL,
  	"multiplier" numeric DEFAULT 1,
  	"color" "enum_loyalty_settings_rules_tiers_color" DEFAULT 'teal'
  );
  
  CREATE TABLE "loyalty_settings_rules_tiers_locales" (
  	"name" varchar NOT NULL,
  	"perks" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "loyalty_settings" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"enabled" boolean DEFAULT false,
  	"rules_basis" "enum_loyalty_settings_rules_basis" DEFAULT 'amount' NOT NULL,
  	"rules_unit_size" numeric,
  	"rules_points_per_unit" numeric,
  	"rules_signup_bonus" numeric DEFAULT 0,
  	"rules_referral_bonus" numeric DEFAULT 0,
  	"rules_claim_max_age_days" numeric DEFAULT 30,
  	"rules_allow_claims" boolean DEFAULT true,
  	"rules_require_receipt" boolean DEFAULT false,
  	"rules_customer_referral_enabled" boolean DEFAULT true,
  	"rules_customer_referral_mode" "enum_loyalty_settings_rules_customer_referral_mode" DEFAULT 'percent',
  	"rules_customer_referral_percent" numeric DEFAULT 50,
  	"rules_customer_referral_fixed_points" numeric DEFAULT 0,
  	"rules_customer_referral_attribution_days" numeric DEFAULT 30,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "loyalty_settings_locales" (
  	"program_name" varchar NOT NULL,
  	"tagline" varchar,
  	"intro" varchar,
  	"terms" jsonb,
  	"password_help" varchar,
  	"rules_currency_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero" ADD CONSTRAINT "pages_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_hero_locales" ADD CONSTRAINT "pages_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_items" ADD CONSTRAINT "pages_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats_items_locales" ADD CONSTRAINT "pages_blocks_stats_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_stats_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_stats" ADD CONSTRAINT "pages_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_families_list" ADD CONSTRAINT "pages_blocks_families_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_families_list_locales" ADD CONSTRAINT "pages_blocks_families_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_families_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_surface_finder" ADD CONSTRAINT "pages_blocks_surface_finder_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_surface_finder_locales" ADD CONSTRAINT "pages_blocks_surface_finder_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_surface_finder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator" ADD CONSTRAINT "pages_blocks_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_calculator_locales" ADD CONSTRAINT "pages_blocks_calculator_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_network_map" ADD CONSTRAINT "pages_blocks_network_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_network_map_locales" ADD CONSTRAINT "pages_blocks_network_map_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_network_map"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_locations_directory" ADD CONSTRAINT "pages_blocks_locations_directory_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_items" ADD CONSTRAINT "pages_blocks_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_items_locales" ADD CONSTRAINT "pages_blocks_steps_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps" ADD CONSTRAINT "pages_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_steps_locales" ADD CONSTRAINT "pages_blocks_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_tags" ADD CONSTRAINT "pages_blocks_feature_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_tags_locales" ADD CONSTRAINT "pages_blocks_feature_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature" ADD CONSTRAINT "pages_blocks_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_feature_locales" ADD CONSTRAINT "pages_blocks_feature_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_feature"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_articles" ADD CONSTRAINT "pages_blocks_latest_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_latest_articles_locales" ADD CONSTRAINT "pages_blocks_latest_articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_latest_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_articles_index" ADD CONSTRAINT "pages_blocks_articles_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta" ADD CONSTRAINT "pages_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cta_locales" ADD CONSTRAINT "pages_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text" ADD CONSTRAINT "pages_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_rich_text_locales" ADD CONSTRAINT "pages_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cards_items" ADD CONSTRAINT "pages_blocks_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cards_items_locales" ADD CONSTRAINT "pages_blocks_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cards" ADD CONSTRAINT "pages_blocks_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_cards_locales" ADD CONSTRAINT "pages_blocks_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_items" ADD CONSTRAINT "pages_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_items_locales" ADD CONSTRAINT "pages_blocks_timeline_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline" ADD CONSTRAINT "pages_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_timeline_locales" ADD CONSTRAINT "pages_blocks_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_checklist_items" ADD CONSTRAINT "pages_blocks_checklist_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_checklist_items_locales" ADD CONSTRAINT "pages_blocks_checklist_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_checklist_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_checklist" ADD CONSTRAINT "pages_blocks_checklist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_checklist_locales" ADD CONSTRAINT "pages_blocks_checklist_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_definitions_items" ADD CONSTRAINT "pages_blocks_definitions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_definitions_items_locales" ADD CONSTRAINT "pages_blocks_definitions_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_definitions_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_definitions" ADD CONSTRAINT "pages_blocks_definitions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_definitions_locales" ADD CONSTRAINT "pages_blocks_definitions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_documents" ADD CONSTRAINT "pages_blocks_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_documents_locales" ADD CONSTRAINT "pages_blocks_documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_media" ADD CONSTRAINT "pages_blocks_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_media" ADD CONSTRAINT "pages_blocks_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_media_locales" ADD CONSTRAINT "pages_blocks_media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_quote_form_project_types" ADD CONSTRAINT "pages_blocks_quote_form_project_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_quote_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_quote_form_project_types_locales" ADD CONSTRAINT "pages_blocks_quote_form_project_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_quote_form_project_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_quote_form" ADD CONSTRAINT "pages_blocks_quote_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_technician_form_specialties" ADD CONSTRAINT "pages_blocks_technician_form_specialties_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_technician_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_technician_form_specialties_locales" ADD CONSTRAINT "pages_blocks_technician_form_specialties_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_technician_form_specialties"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_technician_form" ADD CONSTRAINT "pages_blocks_technician_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_technician_form_locales" ADD CONSTRAINT "pages_blocks_technician_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_technician_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_loyalty_program_show" ADD CONSTRAINT "pages_blocks_loyalty_program_show_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages_blocks_loyalty_program"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_loyalty_program" ADD CONSTRAINT "pages_blocks_loyalty_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details" ADD CONSTRAINT "pages_blocks_contact_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_contact_details_locales" ADD CONSTRAINT "pages_blocks_contact_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_locales" ADD CONSTRAINT "pages_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_rels" ADD CONSTRAINT "pages_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero" ADD CONSTRAINT "_pages_v_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_hero_locales" ADD CONSTRAINT "_pages_v_blocks_hero_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_items" ADD CONSTRAINT "_pages_v_blocks_stats_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats_items_locales" ADD CONSTRAINT "_pages_v_blocks_stats_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_stats_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_stats" ADD CONSTRAINT "_pages_v_blocks_stats_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_families_list" ADD CONSTRAINT "_pages_v_blocks_families_list_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_families_list_locales" ADD CONSTRAINT "_pages_v_blocks_families_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_families_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_surface_finder" ADD CONSTRAINT "_pages_v_blocks_surface_finder_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_surface_finder_locales" ADD CONSTRAINT "_pages_v_blocks_surface_finder_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_surface_finder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator" ADD CONSTRAINT "_pages_v_blocks_calculator_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_calculator_locales" ADD CONSTRAINT "_pages_v_blocks_calculator_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_network_map" ADD CONSTRAINT "_pages_v_blocks_network_map_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_network_map_locales" ADD CONSTRAINT "_pages_v_blocks_network_map_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_network_map"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_locations_directory" ADD CONSTRAINT "_pages_v_blocks_locations_directory_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_items" ADD CONSTRAINT "_pages_v_blocks_steps_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_items_locales" ADD CONSTRAINT "_pages_v_blocks_steps_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps" ADD CONSTRAINT "_pages_v_blocks_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_steps_locales" ADD CONSTRAINT "_pages_v_blocks_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_tags" ADD CONSTRAINT "_pages_v_blocks_feature_tags_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_tags_locales" ADD CONSTRAINT "_pages_v_blocks_feature_tags_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature_tags"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature" ADD CONSTRAINT "_pages_v_blocks_feature_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_feature_locales" ADD CONSTRAINT "_pages_v_blocks_feature_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_feature"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_articles" ADD CONSTRAINT "_pages_v_blocks_latest_articles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_latest_articles_locales" ADD CONSTRAINT "_pages_v_blocks_latest_articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_latest_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_articles_index" ADD CONSTRAINT "_pages_v_blocks_articles_index_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta" ADD CONSTRAINT "_pages_v_blocks_cta_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cta_locales" ADD CONSTRAINT "_pages_v_blocks_cta_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cta"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text" ADD CONSTRAINT "_pages_v_blocks_rich_text_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_rich_text_locales" ADD CONSTRAINT "_pages_v_blocks_rich_text_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_rich_text"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cards_items" ADD CONSTRAINT "_pages_v_blocks_cards_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cards_items_locales" ADD CONSTRAINT "_pages_v_blocks_cards_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cards_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cards" ADD CONSTRAINT "_pages_v_blocks_cards_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_cards_locales" ADD CONSTRAINT "_pages_v_blocks_cards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_cards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_items" ADD CONSTRAINT "_pages_v_blocks_timeline_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_items_locales" ADD CONSTRAINT "_pages_v_blocks_timeline_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline" ADD CONSTRAINT "_pages_v_blocks_timeline_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_timeline_locales" ADD CONSTRAINT "_pages_v_blocks_timeline_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_timeline"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_checklist_items" ADD CONSTRAINT "_pages_v_blocks_checklist_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_checklist_items_locales" ADD CONSTRAINT "_pages_v_blocks_checklist_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_checklist_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_checklist" ADD CONSTRAINT "_pages_v_blocks_checklist_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_checklist_locales" ADD CONSTRAINT "_pages_v_blocks_checklist_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_checklist"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_definitions_items" ADD CONSTRAINT "_pages_v_blocks_definitions_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_definitions_items_locales" ADD CONSTRAINT "_pages_v_blocks_definitions_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_definitions_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_definitions" ADD CONSTRAINT "_pages_v_blocks_definitions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_definitions_locales" ADD CONSTRAINT "_pages_v_blocks_definitions_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_definitions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_documents" ADD CONSTRAINT "_pages_v_blocks_documents_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_documents_locales" ADD CONSTRAINT "_pages_v_blocks_documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_media" ADD CONSTRAINT "_pages_v_blocks_media_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_media" ADD CONSTRAINT "_pages_v_blocks_media_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_media_locales" ADD CONSTRAINT "_pages_v_blocks_media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quote_form_project_types" ADD CONSTRAINT "_pages_v_blocks_quote_form_project_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_quote_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quote_form_project_types_locales" ADD CONSTRAINT "_pages_v_blocks_quote_form_project_types_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_quote_form_project_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_quote_form" ADD CONSTRAINT "_pages_v_blocks_quote_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_technician_form_specialties" ADD CONSTRAINT "_pages_v_blocks_technician_form_specialties_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_technician_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_technician_form_specialties_locales" ADD CONSTRAINT "_pages_v_blocks_technician_form_specialties_locales_paren_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_technician_form_specialties"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_technician_form" ADD CONSTRAINT "_pages_v_blocks_technician_form_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_technician_form_locales" ADD CONSTRAINT "_pages_v_blocks_technician_form_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_technician_form"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_loyalty_program_show" ADD CONSTRAINT "_pages_v_blocks_loyalty_program_show_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v_blocks_loyalty_program"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_loyalty_program" ADD CONSTRAINT "_pages_v_blocks_loyalty_program_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details" ADD CONSTRAINT "_pages_v_blocks_contact_details_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_contact_details_locales" ADD CONSTRAINT "_pages_v_blocks_contact_details_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_contact_details"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v" ADD CONSTRAINT "_pages_v_parent_id_pages_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."pages"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_locales" ADD CONSTRAINT "_pages_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_rels" ADD CONSTRAINT "_pages_v_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "articles" ADD CONSTRAINT "articles_cover_id_media_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_locales" ADD CONSTRAINT "articles_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "articles_locales" ADD CONSTRAINT "articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_parent_id_articles_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v" ADD CONSTRAINT "_articles_v_version_cover_id_media_id_fk" FOREIGN KEY ("version_cover_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_locales" ADD CONSTRAINT "_articles_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_articles_v_locales" ADD CONSTRAINT "_articles_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_articles_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_families" ADD CONSTRAINT "product_families_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_families_locales" ADD CONSTRAINT "product_families_locales_meta_image_id_media_id_fk" FOREIGN KEY ("meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "product_families_locales" ADD CONSTRAINT "product_families_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_families_rels" ADD CONSTRAINT "product_families_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_families_rels" ADD CONSTRAINT "product_families_rels_surfaces_fk" FOREIGN KEY ("surfaces_id") REFERENCES "public"."surfaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "product_families_rels" ADD CONSTRAINT "product_families_rels_product_families_fk" FOREIGN KEY ("product_families_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_families_v" ADD CONSTRAINT "_product_families_v_parent_id_product_families_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."product_families"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_families_v" ADD CONSTRAINT "_product_families_v_version_image_id_media_id_fk" FOREIGN KEY ("version_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_families_v_locales" ADD CONSTRAINT "_product_families_v_locales_version_meta_image_id_media_id_fk" FOREIGN KEY ("version_meta_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_product_families_v_locales" ADD CONSTRAINT "_product_families_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_product_families_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_families_v_rels" ADD CONSTRAINT "_product_families_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_product_families_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_families_v_rels" ADD CONSTRAINT "_product_families_v_rels_surfaces_fk" FOREIGN KEY ("surfaces_id") REFERENCES "public"."surfaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_product_families_v_rels" ADD CONSTRAINT "_product_families_v_rels_product_families_fk" FOREIGN KEY ("product_families_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products_pack_sizes" ADD CONSTRAINT "products_pack_sizes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_family_id_product_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."product_families"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_data_sheet_id_documents_id_fk" FOREIGN KEY ("data_sheet_id") REFERENCES "public"."documents"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products" ADD CONSTRAINT "products_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "products_locales" ADD CONSTRAINT "products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "surfaces_locales" ADD CONSTRAINT "surfaces_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."surfaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "surfaces_rels" ADD CONSTRAINT "surfaces_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."surfaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "surfaces_rels" ADD CONSTRAINT "surfaces_rels_product_families_fk" FOREIGN KEY ("product_families_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "documents_locales" ADD CONSTRAINT "documents_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_phones" ADD CONSTRAINT "locations_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_phones_locales" ADD CONSTRAINT "locations_phones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_phones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_hours" ADD CONSTRAINT "locations_hours_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_hours_locales" ADD CONSTRAINT "locations_hours_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations_hours"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "locations_locales" ADD CONSTRAINT "locations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "quote_requests_items" ADD CONSTRAINT "quote_requests_items_family_id_product_families_id_fk" FOREIGN KEY ("family_id") REFERENCES "public"."product_families"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quote_requests_items" ADD CONSTRAINT "quote_requests_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."quote_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_reward_entry_id_points_transactions_id_fk" FOREIGN KEY ("reward_entry_id") REFERENCES "public"."points_transactions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "quote_requests" ADD CONSTRAINT "quote_requests_assigned_to_id_users_id_fk" FOREIGN KEY ("assigned_to_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_sessions" ADD CONSTRAINT "partners_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_branch_id_locations_id_fk" FOREIGN KEY ("branch_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners" ADD CONSTRAINT "partners_referred_by_id_partners_id_fk" FOREIGN KEY ("referred_by_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partners_texts" ADD CONSTRAINT "partners_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_location_id_locations_id_fk" FOREIGN KEY ("location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_receipt_id_partner_files_id_fk" FOREIGN KEY ("receipt_id") REFERENCES "public"."partner_files"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_referred_partner_id_partners_id_fk" FOREIGN KEY ("referred_partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_quote_id_quote_requests_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quote_requests"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_redemption_id_redemptions_id_fk" FOREIGN KEY ("redemption_id") REFERENCES "public"."redemptions"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "points_transactions" ADD CONSTRAINT "points_transactions_reviewed_by_id_users_id_fk" FOREIGN KEY ("reviewed_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "partner_files" ADD CONSTRAINT "partner_files_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rewards" ADD CONSTRAINT "rewards_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "rewards_locales" ADD CONSTRAINT "rewards_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."rewards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_partner_id_partners_id_fk" FOREIGN KEY ("partner_id") REFERENCES "public"."partners"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_reward_id_rewards_id_fk" FOREIGN KEY ("reward_id") REFERENCES "public"."rewards"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_pickup_location_id_locations_id_fk" FOREIGN KEY ("pickup_location_id") REFERENCES "public"."locations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "redemptions" ADD CONSTRAINT "redemptions_decided_by_id_users_id_fk" FOREIGN KEY ("decided_by_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_product_families_fk" FOREIGN KEY ("product_families_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "redirects_rels" ADD CONSTRAINT "redirects_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_jobs_log" ADD CONSTRAINT "payload_jobs_log_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."payload_jobs"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pages_fk" FOREIGN KEY ("pages_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_articles_fk" FOREIGN KEY ("articles_id") REFERENCES "public"."articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_product_families_fk" FOREIGN KEY ("product_families_id") REFERENCES "public"."product_families"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_products_fk" FOREIGN KEY ("products_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_surfaces_fk" FOREIGN KEY ("surfaces_id") REFERENCES "public"."surfaces"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_documents_fk" FOREIGN KEY ("documents_id") REFERENCES "public"."documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_locations_fk" FOREIGN KEY ("locations_id") REFERENCES "public"."locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_quote_requests_fk" FOREIGN KEY ("quote_requests_id") REFERENCES "public"."quote_requests"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_points_transactions_fk" FOREIGN KEY ("points_transactions_id") REFERENCES "public"."points_transactions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_partner_files_fk" FOREIGN KEY ("partner_files_id") REFERENCES "public"."partner_files"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rewards_fk" FOREIGN KEY ("rewards_id") REFERENCES "public"."rewards"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redemptions_fk" FOREIGN KEY ("redemptions_id") REFERENCES "public"."redemptions"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_rate_limits_fk" FOREIGN KEY ("rate_limits_id") REFERENCES "public"."rate_limits"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_redirects_fk" FOREIGN KEY ("redirects_id") REFERENCES "public"."redirects"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_partners_fk" FOREIGN KEY ("partners_id") REFERENCES "public"."partners"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_social" ADD CONSTRAINT "site_settings_social_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_seo_exclude_from_sitemap" ADD CONSTRAINT "site_settings_seo_exclude_from_sitemap_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_lead_recipients" ADD CONSTRAINT "site_settings_lead_recipients_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_logo_dark_id_media_id_fk" FOREIGN KEY ("logo_dark_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_seo_og_image_id_media_id_fk" FOREIGN KEY ("seo_og_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings_locales" ADD CONSTRAINT "site_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav" ADD CONSTRAINT "header_nav_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_nav_locales" ADD CONSTRAINT "header_nav_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_nav"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_products_menu_footer" ADD CONSTRAINT "header_products_menu_footer_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_products_menu_footer_locales" ADD CONSTRAINT "header_products_menu_footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header_products_menu_footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "header_locales" ADD CONSTRAINT "header_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."header"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links" ADD CONSTRAINT "footer_columns_links_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_links_locales" ADD CONSTRAINT "footer_columns_links_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns_links"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns" ADD CONSTRAINT "footer_columns_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_columns_locales" ADD CONSTRAINT "footer_columns_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer_columns"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "footer_locales" ADD CONSTRAINT "footer_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."footer"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_common_locales" ADD CONSTRAINT "ui_common_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_common"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_order_list_locales" ADD CONSTRAINT "ui_order_list_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_order_list"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_products_locales" ADD CONSTRAINT "ui_products_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_products"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_finder_locales" ADD CONSTRAINT "ui_finder_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_finder"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_calculator_locales" ADD CONSTRAINT "ui_calculator_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_calculator"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_locations_locales" ADD CONSTRAINT "ui_locations_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_locations"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_quote_locales" ADD CONSTRAINT "ui_quote_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_quote"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_technician_locales" ADD CONSTRAINT "ui_technician_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_technician"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_loyalty_locales" ADD CONSTRAINT "ui_loyalty_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_loyalty"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_account_locales" ADD CONSTRAINT "ui_account_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_account"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_partner_locales" ADD CONSTRAINT "ui_partner_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_partner"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ui_articles_locales" ADD CONSTRAINT "ui_articles_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ui_articles"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_steps" ADD CONSTRAINT "loyalty_settings_steps_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_steps_locales" ADD CONSTRAINT "loyalty_settings_steps_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings_steps"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_faq" ADD CONSTRAINT "loyalty_settings_faq_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_faq_locales" ADD CONSTRAINT "loyalty_settings_faq_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings_faq"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_partner_types" ADD CONSTRAINT "loyalty_settings_partner_types_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_partner_types_locales" ADD CONSTRAINT "loyalty_settings_partner_types_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings_partner_types"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_rules_tiers" ADD CONSTRAINT "loyalty_settings_rules_tiers_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_rules_tiers_locales" ADD CONSTRAINT "loyalty_settings_rules_tiers_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings_rules_tiers"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "loyalty_settings_locales" ADD CONSTRAINT "loyalty_settings_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."loyalty_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_hero_order_idx" ON "pages_blocks_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_hero_parent_id_idx" ON "pages_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_hero_path_idx" ON "pages_blocks_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_hero_image_idx" ON "pages_blocks_hero" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_hero_locales_locale_parent_id_unique" ON "pages_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_hero_locales_parent_id_idx" ON "pages_blocks_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_items_order_idx" ON "pages_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_items_parent_id_idx" ON "pages_blocks_stats_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_stats_items_locales_locale_parent_id_unique" ON "pages_blocks_stats_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_stats_items_locales_parent_id_idx" ON "pages_blocks_stats_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_order_idx" ON "pages_blocks_stats" USING btree ("_order");
  CREATE INDEX "pages_blocks_stats_parent_id_idx" ON "pages_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_stats_path_idx" ON "pages_blocks_stats" USING btree ("_path");
  CREATE INDEX "pages_blocks_families_list_order_idx" ON "pages_blocks_families_list" USING btree ("_order");
  CREATE INDEX "pages_blocks_families_list_parent_id_idx" ON "pages_blocks_families_list" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_families_list_path_idx" ON "pages_blocks_families_list" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_families_list_locales_locale_parent_id_unique" ON "pages_blocks_families_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_families_list_locales_parent_id_idx" ON "pages_blocks_families_list_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_surface_finder_order_idx" ON "pages_blocks_surface_finder" USING btree ("_order");
  CREATE INDEX "pages_blocks_surface_finder_parent_id_idx" ON "pages_blocks_surface_finder" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_surface_finder_path_idx" ON "pages_blocks_surface_finder" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_surface_finder_locales_locale_parent_id_unique" ON "pages_blocks_surface_finder_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_surface_finder_locales_parent_id_idx" ON "pages_blocks_surface_finder_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_calculator_order_idx" ON "pages_blocks_calculator" USING btree ("_order");
  CREATE INDEX "pages_blocks_calculator_parent_id_idx" ON "pages_blocks_calculator" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_calculator_path_idx" ON "pages_blocks_calculator" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_calculator_locales_locale_parent_id_unique" ON "pages_blocks_calculator_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_calculator_locales_parent_id_idx" ON "pages_blocks_calculator_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_network_map_order_idx" ON "pages_blocks_network_map" USING btree ("_order");
  CREATE INDEX "pages_blocks_network_map_parent_id_idx" ON "pages_blocks_network_map" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_network_map_path_idx" ON "pages_blocks_network_map" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_network_map_locales_locale_parent_id_unique" ON "pages_blocks_network_map_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_network_map_locales_parent_id_idx" ON "pages_blocks_network_map_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_locations_directory_order_idx" ON "pages_blocks_locations_directory" USING btree ("_order");
  CREATE INDEX "pages_blocks_locations_directory_parent_id_idx" ON "pages_blocks_locations_directory" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_locations_directory_path_idx" ON "pages_blocks_locations_directory" USING btree ("_path");
  CREATE INDEX "pages_blocks_steps_items_order_idx" ON "pages_blocks_steps_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_items_parent_id_idx" ON "pages_blocks_steps_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_steps_items_locales_locale_parent_id_unique" ON "pages_blocks_steps_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_steps_items_locales_parent_id_idx" ON "pages_blocks_steps_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_order_idx" ON "pages_blocks_steps" USING btree ("_order");
  CREATE INDEX "pages_blocks_steps_parent_id_idx" ON "pages_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_steps_path_idx" ON "pages_blocks_steps" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_steps_locales_locale_parent_id_unique" ON "pages_blocks_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_steps_locales_parent_id_idx" ON "pages_blocks_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_tags_order_idx" ON "pages_blocks_feature_tags" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_tags_parent_id_idx" ON "pages_blocks_feature_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_feature_tags_locales_locale_parent_id_unique" ON "pages_blocks_feature_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_feature_tags_locales_parent_id_idx" ON "pages_blocks_feature_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_order_idx" ON "pages_blocks_feature" USING btree ("_order");
  CREATE INDEX "pages_blocks_feature_parent_id_idx" ON "pages_blocks_feature" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_feature_path_idx" ON "pages_blocks_feature" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_feature_locales_locale_parent_id_unique" ON "pages_blocks_feature_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_feature_locales_parent_id_idx" ON "pages_blocks_feature_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_articles_order_idx" ON "pages_blocks_latest_articles" USING btree ("_order");
  CREATE INDEX "pages_blocks_latest_articles_parent_id_idx" ON "pages_blocks_latest_articles" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_latest_articles_path_idx" ON "pages_blocks_latest_articles" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_latest_articles_locales_locale_parent_id_unique" ON "pages_blocks_latest_articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_latest_articles_locales_parent_id_idx" ON "pages_blocks_latest_articles_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_articles_index_order_idx" ON "pages_blocks_articles_index" USING btree ("_order");
  CREATE INDEX "pages_blocks_articles_index_parent_id_idx" ON "pages_blocks_articles_index" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_articles_index_path_idx" ON "pages_blocks_articles_index" USING btree ("_path");
  CREATE INDEX "pages_blocks_cta_order_idx" ON "pages_blocks_cta" USING btree ("_order");
  CREATE INDEX "pages_blocks_cta_parent_id_idx" ON "pages_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cta_path_idx" ON "pages_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_cta_locales_locale_parent_id_unique" ON "pages_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cta_locales_parent_id_idx" ON "pages_blocks_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_order_idx" ON "pages_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "pages_blocks_rich_text_parent_id_idx" ON "pages_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_rich_text_path_idx" ON "pages_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_rich_text_locales_locale_parent_id_unique" ON "pages_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_rich_text_locales_parent_id_idx" ON "pages_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cards_items_order_idx" ON "pages_blocks_cards_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_cards_items_parent_id_idx" ON "pages_blocks_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_cards_items_locales_locale_parent_id_unique" ON "pages_blocks_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cards_items_locales_parent_id_idx" ON "pages_blocks_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cards_order_idx" ON "pages_blocks_cards" USING btree ("_order");
  CREATE INDEX "pages_blocks_cards_parent_id_idx" ON "pages_blocks_cards" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_cards_path_idx" ON "pages_blocks_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_cards_locales_locale_parent_id_unique" ON "pages_blocks_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_cards_locales_parent_id_idx" ON "pages_blocks_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_items_order_idx" ON "pages_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_items_parent_id_idx" ON "pages_blocks_timeline_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_timeline_items_locales_locale_parent_id_unique" ON "pages_blocks_timeline_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_timeline_items_locales_parent_id_idx" ON "pages_blocks_timeline_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_order_idx" ON "pages_blocks_timeline" USING btree ("_order");
  CREATE INDEX "pages_blocks_timeline_parent_id_idx" ON "pages_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_timeline_path_idx" ON "pages_blocks_timeline" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_timeline_locales_locale_parent_id_unique" ON "pages_blocks_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_timeline_locales_parent_id_idx" ON "pages_blocks_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_checklist_items_order_idx" ON "pages_blocks_checklist_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_checklist_items_parent_id_idx" ON "pages_blocks_checklist_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_checklist_items_locales_locale_parent_id_unique" ON "pages_blocks_checklist_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_checklist_items_locales_parent_id_idx" ON "pages_blocks_checklist_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_checklist_order_idx" ON "pages_blocks_checklist" USING btree ("_order");
  CREATE INDEX "pages_blocks_checklist_parent_id_idx" ON "pages_blocks_checklist" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_checklist_path_idx" ON "pages_blocks_checklist" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_checklist_locales_locale_parent_id_unique" ON "pages_blocks_checklist_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_checklist_locales_parent_id_idx" ON "pages_blocks_checklist_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_definitions_items_order_idx" ON "pages_blocks_definitions_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_definitions_items_parent_id_idx" ON "pages_blocks_definitions_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_definitions_items_locales_locale_parent_id_uniq" ON "pages_blocks_definitions_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_definitions_items_locales_parent_id_idx" ON "pages_blocks_definitions_items_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_definitions_order_idx" ON "pages_blocks_definitions" USING btree ("_order");
  CREATE INDEX "pages_blocks_definitions_parent_id_idx" ON "pages_blocks_definitions" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_definitions_path_idx" ON "pages_blocks_definitions" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_definitions_locales_locale_parent_id_unique" ON "pages_blocks_definitions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_definitions_locales_parent_id_idx" ON "pages_blocks_definitions_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_documents_order_idx" ON "pages_blocks_documents" USING btree ("_order");
  CREATE INDEX "pages_blocks_documents_parent_id_idx" ON "pages_blocks_documents" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_documents_path_idx" ON "pages_blocks_documents" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_documents_locales_locale_parent_id_unique" ON "pages_blocks_documents_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_documents_locales_parent_id_idx" ON "pages_blocks_documents_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_media_order_idx" ON "pages_blocks_media" USING btree ("_order");
  CREATE INDEX "pages_blocks_media_parent_id_idx" ON "pages_blocks_media" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_media_path_idx" ON "pages_blocks_media" USING btree ("_path");
  CREATE INDEX "pages_blocks_media_image_idx" ON "pages_blocks_media" USING btree ("image_id");
  CREATE UNIQUE INDEX "pages_blocks_media_locales_locale_parent_id_unique" ON "pages_blocks_media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_media_locales_parent_id_idx" ON "pages_blocks_media_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quote_form_project_types_order_idx" ON "pages_blocks_quote_form_project_types" USING btree ("_order");
  CREATE INDEX "pages_blocks_quote_form_project_types_parent_id_idx" ON "pages_blocks_quote_form_project_types" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_quote_form_project_types_locales_locale_parent_" ON "pages_blocks_quote_form_project_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_quote_form_project_types_locales_parent_id_idx" ON "pages_blocks_quote_form_project_types_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quote_form_order_idx" ON "pages_blocks_quote_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_quote_form_parent_id_idx" ON "pages_blocks_quote_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_quote_form_path_idx" ON "pages_blocks_quote_form" USING btree ("_path");
  CREATE INDEX "pages_blocks_technician_form_specialties_order_idx" ON "pages_blocks_technician_form_specialties" USING btree ("_order");
  CREATE INDEX "pages_blocks_technician_form_specialties_parent_id_idx" ON "pages_blocks_technician_form_specialties" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_blocks_technician_form_specialties_locales_locale_pare" ON "pages_blocks_technician_form_specialties_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_technician_form_specialties_locales_parent__idx" ON "pages_blocks_technician_form_specialties_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_technician_form_order_idx" ON "pages_blocks_technician_form" USING btree ("_order");
  CREATE INDEX "pages_blocks_technician_form_parent_id_idx" ON "pages_blocks_technician_form" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_technician_form_path_idx" ON "pages_blocks_technician_form" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_technician_form_locales_locale_parent_id_unique" ON "pages_blocks_technician_form_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_technician_form_locales_parent_id_idx" ON "pages_blocks_technician_form_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_loyalty_program_show_order_idx" ON "pages_blocks_loyalty_program_show" USING btree ("order");
  CREATE INDEX "pages_blocks_loyalty_program_show_parent_idx" ON "pages_blocks_loyalty_program_show" USING btree ("parent_id");
  CREATE INDEX "pages_blocks_loyalty_program_order_idx" ON "pages_blocks_loyalty_program" USING btree ("_order");
  CREATE INDEX "pages_blocks_loyalty_program_parent_id_idx" ON "pages_blocks_loyalty_program" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_loyalty_program_path_idx" ON "pages_blocks_loyalty_program" USING btree ("_path");
  CREATE INDEX "pages_blocks_contact_details_order_idx" ON "pages_blocks_contact_details" USING btree ("_order");
  CREATE INDEX "pages_blocks_contact_details_parent_id_idx" ON "pages_blocks_contact_details" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_contact_details_path_idx" ON "pages_blocks_contact_details" USING btree ("_path");
  CREATE UNIQUE INDEX "pages_blocks_contact_details_locales_locale_parent_id_unique" ON "pages_blocks_contact_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_blocks_contact_details_locales_parent_id_idx" ON "pages_blocks_contact_details_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "pages_slug_idx" ON "pages" USING btree ("slug");
  CREATE INDEX "pages_updated_at_idx" ON "pages" USING btree ("updated_at");
  CREATE INDEX "pages_created_at_idx" ON "pages" USING btree ("created_at");
  CREATE INDEX "pages__status_idx" ON "pages" USING btree ("_status");
  CREATE INDEX "pages_meta_meta_image_idx" ON "pages_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "pages_locales_locale_parent_id_unique" ON "pages_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "pages_locales_parent_id_idx" ON "pages_locales" USING btree ("_parent_id");
  CREATE INDEX "pages_rels_order_idx" ON "pages_rels" USING btree ("order");
  CREATE INDEX "pages_rels_parent_idx" ON "pages_rels" USING btree ("parent_id");
  CREATE INDEX "pages_rels_path_idx" ON "pages_rels" USING btree ("path");
  CREATE INDEX "pages_rels_media_id_idx" ON "pages_rels" USING btree ("media_id");
  CREATE INDEX "pages_rels_documents_id_idx" ON "pages_rels" USING btree ("documents_id");
  CREATE INDEX "_pages_v_blocks_hero_order_idx" ON "_pages_v_blocks_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_hero_parent_id_idx" ON "_pages_v_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_path_idx" ON "_pages_v_blocks_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_hero_image_idx" ON "_pages_v_blocks_hero" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_hero_locales_locale_parent_id_unique" ON "_pages_v_blocks_hero_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_hero_locales_parent_id_idx" ON "_pages_v_blocks_hero_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_items_order_idx" ON "_pages_v_blocks_stats_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_items_parent_id_idx" ON "_pages_v_blocks_stats_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_stats_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_stats_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_items_locales_parent_id_idx" ON "_pages_v_blocks_stats_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_order_idx" ON "_pages_v_blocks_stats" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_stats_parent_id_idx" ON "_pages_v_blocks_stats" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_stats_path_idx" ON "_pages_v_blocks_stats" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_families_list_order_idx" ON "_pages_v_blocks_families_list" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_families_list_parent_id_idx" ON "_pages_v_blocks_families_list" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_families_list_path_idx" ON "_pages_v_blocks_families_list" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_families_list_locales_locale_parent_id_uniqu" ON "_pages_v_blocks_families_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_families_list_locales_parent_id_idx" ON "_pages_v_blocks_families_list_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_surface_finder_order_idx" ON "_pages_v_blocks_surface_finder" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_surface_finder_parent_id_idx" ON "_pages_v_blocks_surface_finder" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_surface_finder_path_idx" ON "_pages_v_blocks_surface_finder" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_surface_finder_locales_locale_parent_id_uniq" ON "_pages_v_blocks_surface_finder_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_surface_finder_locales_parent_id_idx" ON "_pages_v_blocks_surface_finder_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_order_idx" ON "_pages_v_blocks_calculator" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_calculator_parent_id_idx" ON "_pages_v_blocks_calculator" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_path_idx" ON "_pages_v_blocks_calculator" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_calculator_locales_locale_parent_id_unique" ON "_pages_v_blocks_calculator_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_calculator_locales_parent_id_idx" ON "_pages_v_blocks_calculator_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_network_map_order_idx" ON "_pages_v_blocks_network_map" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_network_map_parent_id_idx" ON "_pages_v_blocks_network_map" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_network_map_path_idx" ON "_pages_v_blocks_network_map" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_network_map_locales_locale_parent_id_unique" ON "_pages_v_blocks_network_map_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_network_map_locales_parent_id_idx" ON "_pages_v_blocks_network_map_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_locations_directory_order_idx" ON "_pages_v_blocks_locations_directory" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_locations_directory_parent_id_idx" ON "_pages_v_blocks_locations_directory" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_locations_directory_path_idx" ON "_pages_v_blocks_locations_directory" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_steps_items_order_idx" ON "_pages_v_blocks_steps_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_items_parent_id_idx" ON "_pages_v_blocks_steps_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_steps_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_steps_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_items_locales_parent_id_idx" ON "_pages_v_blocks_steps_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_order_idx" ON "_pages_v_blocks_steps" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_steps_parent_id_idx" ON "_pages_v_blocks_steps" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_path_idx" ON "_pages_v_blocks_steps" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_steps_locales_locale_parent_id_unique" ON "_pages_v_blocks_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_steps_locales_parent_id_idx" ON "_pages_v_blocks_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_tags_order_idx" ON "_pages_v_blocks_feature_tags" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_tags_parent_id_idx" ON "_pages_v_blocks_feature_tags" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_feature_tags_locales_locale_parent_id_unique" ON "_pages_v_blocks_feature_tags_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_tags_locales_parent_id_idx" ON "_pages_v_blocks_feature_tags_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_order_idx" ON "_pages_v_blocks_feature" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_feature_parent_id_idx" ON "_pages_v_blocks_feature" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_path_idx" ON "_pages_v_blocks_feature" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_feature_locales_locale_parent_id_unique" ON "_pages_v_blocks_feature_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_feature_locales_parent_id_idx" ON "_pages_v_blocks_feature_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_articles_order_idx" ON "_pages_v_blocks_latest_articles" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_latest_articles_parent_id_idx" ON "_pages_v_blocks_latest_articles" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_articles_path_idx" ON "_pages_v_blocks_latest_articles" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_latest_articles_locales_locale_parent_id_uni" ON "_pages_v_blocks_latest_articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_latest_articles_locales_parent_id_idx" ON "_pages_v_blocks_latest_articles_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_articles_index_order_idx" ON "_pages_v_blocks_articles_index" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_articles_index_parent_id_idx" ON "_pages_v_blocks_articles_index" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_articles_index_path_idx" ON "_pages_v_blocks_articles_index" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_cta_order_idx" ON "_pages_v_blocks_cta" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cta_parent_id_idx" ON "_pages_v_blocks_cta" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_path_idx" ON "_pages_v_blocks_cta" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_cta_locales_locale_parent_id_unique" ON "_pages_v_blocks_cta_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cta_locales_parent_id_idx" ON "_pages_v_blocks_cta_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_order_idx" ON "_pages_v_blocks_rich_text" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_rich_text_parent_id_idx" ON "_pages_v_blocks_rich_text" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_path_idx" ON "_pages_v_blocks_rich_text" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_rich_text_locales_locale_parent_id_unique" ON "_pages_v_blocks_rich_text_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_rich_text_locales_parent_id_idx" ON "_pages_v_blocks_rich_text_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cards_items_order_idx" ON "_pages_v_blocks_cards_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cards_items_parent_id_idx" ON "_pages_v_blocks_cards_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_cards_items_locales_locale_parent_id_unique" ON "_pages_v_blocks_cards_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cards_items_locales_parent_id_idx" ON "_pages_v_blocks_cards_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cards_order_idx" ON "_pages_v_blocks_cards" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_cards_parent_id_idx" ON "_pages_v_blocks_cards" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_cards_path_idx" ON "_pages_v_blocks_cards" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_cards_locales_locale_parent_id_unique" ON "_pages_v_blocks_cards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_cards_locales_parent_id_idx" ON "_pages_v_blocks_cards_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_items_order_idx" ON "_pages_v_blocks_timeline_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_items_parent_id_idx" ON "_pages_v_blocks_timeline_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_timeline_items_locales_locale_parent_id_uniq" ON "_pages_v_blocks_timeline_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_items_locales_parent_id_idx" ON "_pages_v_blocks_timeline_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_order_idx" ON "_pages_v_blocks_timeline" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_timeline_parent_id_idx" ON "_pages_v_blocks_timeline" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_path_idx" ON "_pages_v_blocks_timeline" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_timeline_locales_locale_parent_id_unique" ON "_pages_v_blocks_timeline_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_timeline_locales_parent_id_idx" ON "_pages_v_blocks_timeline_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_checklist_items_order_idx" ON "_pages_v_blocks_checklist_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_checklist_items_parent_id_idx" ON "_pages_v_blocks_checklist_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_checklist_items_locales_locale_parent_id_uni" ON "_pages_v_blocks_checklist_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_checklist_items_locales_parent_id_idx" ON "_pages_v_blocks_checklist_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_checklist_order_idx" ON "_pages_v_blocks_checklist" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_checklist_parent_id_idx" ON "_pages_v_blocks_checklist" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_checklist_path_idx" ON "_pages_v_blocks_checklist" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_checklist_locales_locale_parent_id_unique" ON "_pages_v_blocks_checklist_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_checklist_locales_parent_id_idx" ON "_pages_v_blocks_checklist_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_definitions_items_order_idx" ON "_pages_v_blocks_definitions_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_definitions_items_parent_id_idx" ON "_pages_v_blocks_definitions_items" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_definitions_items_locales_locale_parent_id_u" ON "_pages_v_blocks_definitions_items_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_definitions_items_locales_parent_id_idx" ON "_pages_v_blocks_definitions_items_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_definitions_order_idx" ON "_pages_v_blocks_definitions" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_definitions_parent_id_idx" ON "_pages_v_blocks_definitions" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_definitions_path_idx" ON "_pages_v_blocks_definitions" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_definitions_locales_locale_parent_id_unique" ON "_pages_v_blocks_definitions_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_definitions_locales_parent_id_idx" ON "_pages_v_blocks_definitions_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_documents_order_idx" ON "_pages_v_blocks_documents" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_documents_parent_id_idx" ON "_pages_v_blocks_documents" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_documents_path_idx" ON "_pages_v_blocks_documents" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_documents_locales_locale_parent_id_unique" ON "_pages_v_blocks_documents_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_documents_locales_parent_id_idx" ON "_pages_v_blocks_documents_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_media_order_idx" ON "_pages_v_blocks_media" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_media_parent_id_idx" ON "_pages_v_blocks_media" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_media_path_idx" ON "_pages_v_blocks_media" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_media_image_idx" ON "_pages_v_blocks_media" USING btree ("image_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_media_locales_locale_parent_id_unique" ON "_pages_v_blocks_media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_media_locales_parent_id_idx" ON "_pages_v_blocks_media_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_form_project_types_order_idx" ON "_pages_v_blocks_quote_form_project_types" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quote_form_project_types_parent_id_idx" ON "_pages_v_blocks_quote_form_project_types" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_quote_form_project_types_locales_locale_pare" ON "_pages_v_blocks_quote_form_project_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_form_project_types_locales_parent__idx" ON "_pages_v_blocks_quote_form_project_types_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_form_order_idx" ON "_pages_v_blocks_quote_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_quote_form_parent_id_idx" ON "_pages_v_blocks_quote_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_quote_form_path_idx" ON "_pages_v_blocks_quote_form" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_technician_form_specialties_order_idx" ON "_pages_v_blocks_technician_form_specialties" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_technician_form_specialties_parent_id_idx" ON "_pages_v_blocks_technician_form_specialties" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_pages_v_blocks_technician_form_specialties_locales_locale_p" ON "_pages_v_blocks_technician_form_specialties_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_technician_form_specialties_locales_pare_idx" ON "_pages_v_blocks_technician_form_specialties_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_technician_form_order_idx" ON "_pages_v_blocks_technician_form" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_technician_form_parent_id_idx" ON "_pages_v_blocks_technician_form" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_technician_form_path_idx" ON "_pages_v_blocks_technician_form" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_technician_form_locales_locale_parent_id_uni" ON "_pages_v_blocks_technician_form_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_technician_form_locales_parent_id_idx" ON "_pages_v_blocks_technician_form_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_loyalty_program_show_order_idx" ON "_pages_v_blocks_loyalty_program_show" USING btree ("order");
  CREATE INDEX "_pages_v_blocks_loyalty_program_show_parent_idx" ON "_pages_v_blocks_loyalty_program_show" USING btree ("parent_id");
  CREATE INDEX "_pages_v_blocks_loyalty_program_order_idx" ON "_pages_v_blocks_loyalty_program" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_loyalty_program_parent_id_idx" ON "_pages_v_blocks_loyalty_program" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_loyalty_program_path_idx" ON "_pages_v_blocks_loyalty_program" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_contact_details_order_idx" ON "_pages_v_blocks_contact_details" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_contact_details_parent_id_idx" ON "_pages_v_blocks_contact_details" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_path_idx" ON "_pages_v_blocks_contact_details" USING btree ("_path");
  CREATE UNIQUE INDEX "_pages_v_blocks_contact_details_locales_locale_parent_id_uni" ON "_pages_v_blocks_contact_details_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_blocks_contact_details_locales_parent_id_idx" ON "_pages_v_blocks_contact_details_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_parent_idx" ON "_pages_v" USING btree ("parent_id");
  CREATE INDEX "_pages_v_version_version_slug_idx" ON "_pages_v" USING btree ("version_slug");
  CREATE INDEX "_pages_v_version_version_updated_at_idx" ON "_pages_v" USING btree ("version_updated_at");
  CREATE INDEX "_pages_v_version_version_created_at_idx" ON "_pages_v" USING btree ("version_created_at");
  CREATE INDEX "_pages_v_version_version__status_idx" ON "_pages_v" USING btree ("version__status");
  CREATE INDEX "_pages_v_created_at_idx" ON "_pages_v" USING btree ("created_at");
  CREATE INDEX "_pages_v_updated_at_idx" ON "_pages_v" USING btree ("updated_at");
  CREATE INDEX "_pages_v_snapshot_idx" ON "_pages_v" USING btree ("snapshot");
  CREATE INDEX "_pages_v_published_locale_idx" ON "_pages_v" USING btree ("published_locale");
  CREATE INDEX "_pages_v_latest_idx" ON "_pages_v" USING btree ("latest");
  CREATE INDEX "_pages_v_autosave_idx" ON "_pages_v" USING btree ("autosave");
  CREATE INDEX "_pages_v_version_meta_version_meta_image_idx" ON "_pages_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_pages_v_locales_locale_parent_id_unique" ON "_pages_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_pages_v_locales_parent_id_idx" ON "_pages_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_rels_order_idx" ON "_pages_v_rels" USING btree ("order");
  CREATE INDEX "_pages_v_rels_parent_idx" ON "_pages_v_rels" USING btree ("parent_id");
  CREATE INDEX "_pages_v_rels_path_idx" ON "_pages_v_rels" USING btree ("path");
  CREATE INDEX "_pages_v_rels_media_id_idx" ON "_pages_v_rels" USING btree ("media_id");
  CREATE INDEX "_pages_v_rels_documents_id_idx" ON "_pages_v_rels" USING btree ("documents_id");
  CREATE UNIQUE INDEX "articles_slug_idx" ON "articles" USING btree ("slug");
  CREATE INDEX "articles_cover_idx" ON "articles" USING btree ("cover_id");
  CREATE INDEX "articles_updated_at_idx" ON "articles" USING btree ("updated_at");
  CREATE INDEX "articles_created_at_idx" ON "articles" USING btree ("created_at");
  CREATE INDEX "articles__status_idx" ON "articles" USING btree ("_status");
  CREATE INDEX "articles_meta_meta_image_idx" ON "articles_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "articles_locales_locale_parent_id_unique" ON "articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "articles_locales_parent_id_idx" ON "articles_locales" USING btree ("_parent_id");
  CREATE INDEX "_articles_v_parent_idx" ON "_articles_v" USING btree ("parent_id");
  CREATE INDEX "_articles_v_version_version_slug_idx" ON "_articles_v" USING btree ("version_slug");
  CREATE INDEX "_articles_v_version_version_cover_idx" ON "_articles_v" USING btree ("version_cover_id");
  CREATE INDEX "_articles_v_version_version_updated_at_idx" ON "_articles_v" USING btree ("version_updated_at");
  CREATE INDEX "_articles_v_version_version_created_at_idx" ON "_articles_v" USING btree ("version_created_at");
  CREATE INDEX "_articles_v_version_version__status_idx" ON "_articles_v" USING btree ("version__status");
  CREATE INDEX "_articles_v_created_at_idx" ON "_articles_v" USING btree ("created_at");
  CREATE INDEX "_articles_v_updated_at_idx" ON "_articles_v" USING btree ("updated_at");
  CREATE INDEX "_articles_v_snapshot_idx" ON "_articles_v" USING btree ("snapshot");
  CREATE INDEX "_articles_v_published_locale_idx" ON "_articles_v" USING btree ("published_locale");
  CREATE INDEX "_articles_v_latest_idx" ON "_articles_v" USING btree ("latest");
  CREATE INDEX "_articles_v_autosave_idx" ON "_articles_v" USING btree ("autosave");
  CREATE INDEX "_articles_v_version_meta_version_meta_image_idx" ON "_articles_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_articles_v_locales_locale_parent_id_unique" ON "_articles_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_articles_v_locales_parent_id_idx" ON "_articles_v_locales" USING btree ("_parent_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_wide_sizes_wide_filename_idx" ON "media" USING btree ("sizes_wide_filename");
  CREATE INDEX "media_sizes_og_sizes_og_filename_idx" ON "media" USING btree ("sizes_og_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "product_families_slug_idx" ON "product_families" USING btree ("slug");
  CREATE INDEX "product_families_image_idx" ON "product_families" USING btree ("image_id");
  CREATE INDEX "product_families_updated_at_idx" ON "product_families" USING btree ("updated_at");
  CREATE INDEX "product_families_created_at_idx" ON "product_families" USING btree ("created_at");
  CREATE INDEX "product_families__status_idx" ON "product_families" USING btree ("_status");
  CREATE INDEX "product_families_meta_meta_image_idx" ON "product_families_locales" USING btree ("meta_image_id","_locale");
  CREATE UNIQUE INDEX "product_families_locales_locale_parent_id_unique" ON "product_families_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "product_families_locales_parent_id_idx" ON "product_families_locales" USING btree ("_parent_id");
  CREATE INDEX "product_families_rels_order_idx" ON "product_families_rels" USING btree ("order");
  CREATE INDEX "product_families_rels_parent_idx" ON "product_families_rels" USING btree ("parent_id");
  CREATE INDEX "product_families_rels_path_idx" ON "product_families_rels" USING btree ("path");
  CREATE INDEX "product_families_rels_surfaces_id_idx" ON "product_families_rels" USING btree ("surfaces_id");
  CREATE INDEX "product_families_rels_product_families_id_idx" ON "product_families_rels" USING btree ("product_families_id");
  CREATE INDEX "_product_families_v_parent_idx" ON "_product_families_v" USING btree ("parent_id");
  CREATE INDEX "_product_families_v_version_version_slug_idx" ON "_product_families_v" USING btree ("version_slug");
  CREATE INDEX "_product_families_v_version_version_image_idx" ON "_product_families_v" USING btree ("version_image_id");
  CREATE INDEX "_product_families_v_version_version_updated_at_idx" ON "_product_families_v" USING btree ("version_updated_at");
  CREATE INDEX "_product_families_v_version_version_created_at_idx" ON "_product_families_v" USING btree ("version_created_at");
  CREATE INDEX "_product_families_v_version_version__status_idx" ON "_product_families_v" USING btree ("version__status");
  CREATE INDEX "_product_families_v_created_at_idx" ON "_product_families_v" USING btree ("created_at");
  CREATE INDEX "_product_families_v_updated_at_idx" ON "_product_families_v" USING btree ("updated_at");
  CREATE INDEX "_product_families_v_snapshot_idx" ON "_product_families_v" USING btree ("snapshot");
  CREATE INDEX "_product_families_v_published_locale_idx" ON "_product_families_v" USING btree ("published_locale");
  CREATE INDEX "_product_families_v_latest_idx" ON "_product_families_v" USING btree ("latest");
  CREATE INDEX "_product_families_v_autosave_idx" ON "_product_families_v" USING btree ("autosave");
  CREATE INDEX "_product_families_v_version_meta_version_meta_image_idx" ON "_product_families_v_locales" USING btree ("version_meta_image_id","_locale");
  CREATE UNIQUE INDEX "_product_families_v_locales_locale_parent_id_unique" ON "_product_families_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_product_families_v_locales_parent_id_idx" ON "_product_families_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_product_families_v_rels_order_idx" ON "_product_families_v_rels" USING btree ("order");
  CREATE INDEX "_product_families_v_rels_parent_idx" ON "_product_families_v_rels" USING btree ("parent_id");
  CREATE INDEX "_product_families_v_rels_path_idx" ON "_product_families_v_rels" USING btree ("path");
  CREATE INDEX "_product_families_v_rels_surfaces_id_idx" ON "_product_families_v_rels" USING btree ("surfaces_id");
  CREATE INDEX "_product_families_v_rels_product_families_id_idx" ON "_product_families_v_rels" USING btree ("product_families_id");
  CREATE INDEX "products_pack_sizes_order_idx" ON "products_pack_sizes" USING btree ("_order");
  CREATE INDEX "products_pack_sizes_parent_id_idx" ON "products_pack_sizes" USING btree ("_parent_id");
  CREATE INDEX "products_family_idx" ON "products" USING btree ("family_id");
  CREATE INDEX "products_data_sheet_idx" ON "products" USING btree ("data_sheet_id");
  CREATE INDEX "products_image_idx" ON "products" USING btree ("image_id");
  CREATE INDEX "products_updated_at_idx" ON "products" USING btree ("updated_at");
  CREATE INDEX "products_created_at_idx" ON "products" USING btree ("created_at");
  CREATE UNIQUE INDEX "products_locales_locale_parent_id_unique" ON "products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "products_locales_parent_id_idx" ON "products_locales" USING btree ("_parent_id");
  CREATE INDEX "surfaces_updated_at_idx" ON "surfaces" USING btree ("updated_at");
  CREATE INDEX "surfaces_created_at_idx" ON "surfaces" USING btree ("created_at");
  CREATE UNIQUE INDEX "surfaces_locales_locale_parent_id_unique" ON "surfaces_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "surfaces_locales_parent_id_idx" ON "surfaces_locales" USING btree ("_parent_id");
  CREATE INDEX "surfaces_rels_order_idx" ON "surfaces_rels" USING btree ("order");
  CREATE INDEX "surfaces_rels_parent_idx" ON "surfaces_rels" USING btree ("parent_id");
  CREATE INDEX "surfaces_rels_path_idx" ON "surfaces_rels" USING btree ("path");
  CREATE INDEX "surfaces_rels_product_families_id_idx" ON "surfaces_rels" USING btree ("product_families_id");
  CREATE INDEX "documents_updated_at_idx" ON "documents" USING btree ("updated_at");
  CREATE INDEX "documents_created_at_idx" ON "documents" USING btree ("created_at");
  CREATE UNIQUE INDEX "documents_filename_idx" ON "documents" USING btree ("filename");
  CREATE UNIQUE INDEX "documents_locales_locale_parent_id_unique" ON "documents_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "documents_locales_parent_id_idx" ON "documents_locales" USING btree ("_parent_id");
  CREATE INDEX "locations_phones_order_idx" ON "locations_phones" USING btree ("_order");
  CREATE INDEX "locations_phones_parent_id_idx" ON "locations_phones" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_phones_locales_locale_parent_id_unique" ON "locations_phones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_phones_locales_parent_id_idx" ON "locations_phones_locales" USING btree ("_parent_id");
  CREATE INDEX "locations_hours_order_idx" ON "locations_hours" USING btree ("_order");
  CREATE INDEX "locations_hours_parent_id_idx" ON "locations_hours" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_hours_locales_locale_parent_id_unique" ON "locations_hours_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_hours_locales_parent_id_idx" ON "locations_hours_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "locations_slug_idx" ON "locations" USING btree ("slug");
  CREATE INDEX "locations_updated_at_idx" ON "locations" USING btree ("updated_at");
  CREATE INDEX "locations_created_at_idx" ON "locations" USING btree ("created_at");
  CREATE UNIQUE INDEX "locations_locales_locale_parent_id_unique" ON "locations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "locations_locales_parent_id_idx" ON "locations_locales" USING btree ("_parent_id");
  CREATE INDEX "quote_requests_items_order_idx" ON "quote_requests_items" USING btree ("_order");
  CREATE INDEX "quote_requests_items_parent_id_idx" ON "quote_requests_items" USING btree ("_parent_id");
  CREATE INDEX "quote_requests_items_family_idx" ON "quote_requests_items" USING btree ("family_id");
  CREATE UNIQUE INDEX "quote_requests_reference_idx" ON "quote_requests" USING btree ("reference");
  CREATE INDEX "quote_requests_partner_idx" ON "quote_requests" USING btree ("partner_id");
  CREATE INDEX "quote_requests_reward_entry_idx" ON "quote_requests" USING btree ("reward_entry_id");
  CREATE INDEX "quote_requests_location_idx" ON "quote_requests" USING btree ("location_id");
  CREATE INDEX "quote_requests_assigned_to_idx" ON "quote_requests" USING btree ("assigned_to_id");
  CREATE INDEX "quote_requests_updated_at_idx" ON "quote_requests" USING btree ("updated_at");
  CREATE INDEX "quote_requests_created_at_idx" ON "quote_requests" USING btree ("created_at");
  CREATE INDEX "partners_sessions_order_idx" ON "partners_sessions" USING btree ("_order");
  CREATE INDEX "partners_sessions_parent_id_idx" ON "partners_sessions" USING btree ("_parent_id");
  CREATE INDEX "partners_partner_type_idx" ON "partners" USING btree ("partner_type");
  CREATE INDEX "partners_registry_number_idx" ON "partners" USING btree ("registry_number");
  CREATE INDEX "partners_branch_idx" ON "partners" USING btree ("branch_id");
  CREATE UNIQUE INDEX "partners_member_code_idx" ON "partners" USING btree ("member_code");
  CREATE INDEX "partners_referred_by_idx" ON "partners" USING btree ("referred_by_id");
  CREATE INDEX "partners_updated_at_idx" ON "partners" USING btree ("updated_at");
  CREATE INDEX "partners_created_at_idx" ON "partners" USING btree ("created_at");
  CREATE UNIQUE INDEX "partners_username_idx" ON "partners" USING btree ("username");
  CREATE INDEX "partners_texts_order_parent" ON "partners_texts" USING btree ("order","parent_id");
  CREATE INDEX "points_transactions_reference_idx" ON "points_transactions" USING btree ("reference");
  CREATE INDEX "points_transactions_partner_idx" ON "points_transactions" USING btree ("partner_id");
  CREATE INDEX "points_transactions_invoice_number_idx" ON "points_transactions" USING btree ("invoice_number");
  CREATE INDEX "points_transactions_location_idx" ON "points_transactions" USING btree ("location_id");
  CREATE INDEX "points_transactions_receipt_idx" ON "points_transactions" USING btree ("receipt_id");
  CREATE INDEX "points_transactions_referred_partner_idx" ON "points_transactions" USING btree ("referred_partner_id");
  CREATE INDEX "points_transactions_quote_idx" ON "points_transactions" USING btree ("quote_id");
  CREATE INDEX "points_transactions_redemption_idx" ON "points_transactions" USING btree ("redemption_id");
  CREATE INDEX "points_transactions_reviewed_by_idx" ON "points_transactions" USING btree ("reviewed_by_id");
  CREATE INDEX "points_transactions_updated_at_idx" ON "points_transactions" USING btree ("updated_at");
  CREATE INDEX "points_transactions_created_at_idx" ON "points_transactions" USING btree ("created_at");
  CREATE INDEX "partner_files_partner_idx" ON "partner_files" USING btree ("partner_id");
  CREATE INDEX "partner_files_updated_at_idx" ON "partner_files" USING btree ("updated_at");
  CREATE INDEX "partner_files_created_at_idx" ON "partner_files" USING btree ("created_at");
  CREATE UNIQUE INDEX "partner_files_filename_idx" ON "partner_files" USING btree ("filename");
  CREATE INDEX "partner_files_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "partner_files" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "rewards_image_idx" ON "rewards" USING btree ("image_id");
  CREATE INDEX "rewards_updated_at_idx" ON "rewards" USING btree ("updated_at");
  CREATE INDEX "rewards_created_at_idx" ON "rewards" USING btree ("created_at");
  CREATE UNIQUE INDEX "rewards_locales_locale_parent_id_unique" ON "rewards_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "rewards_locales_parent_id_idx" ON "rewards_locales" USING btree ("_parent_id");
  CREATE INDEX "redemptions_reference_idx" ON "redemptions" USING btree ("reference");
  CREATE INDEX "redemptions_partner_idx" ON "redemptions" USING btree ("partner_id");
  CREATE INDEX "redemptions_reward_idx" ON "redemptions" USING btree ("reward_id");
  CREATE INDEX "redemptions_pickup_location_idx" ON "redemptions" USING btree ("pickup_location_id");
  CREATE INDEX "redemptions_decided_by_idx" ON "redemptions" USING btree ("decided_by_id");
  CREATE INDEX "redemptions_updated_at_idx" ON "redemptions" USING btree ("updated_at");
  CREATE INDEX "redemptions_created_at_idx" ON "redemptions" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE INDEX "rate_limits_key_idx" ON "rate_limits" USING btree ("key");
  CREATE INDEX "rate_limits_updated_at_idx" ON "rate_limits" USING btree ("updated_at");
  CREATE INDEX "rate_limits_created_at_idx" ON "rate_limits" USING btree ("created_at");
  CREATE UNIQUE INDEX "redirects_from_idx" ON "redirects" USING btree ("from");
  CREATE INDEX "redirects_updated_at_idx" ON "redirects" USING btree ("updated_at");
  CREATE INDEX "redirects_created_at_idx" ON "redirects" USING btree ("created_at");
  CREATE INDEX "redirects_rels_order_idx" ON "redirects_rels" USING btree ("order");
  CREATE INDEX "redirects_rels_parent_idx" ON "redirects_rels" USING btree ("parent_id");
  CREATE INDEX "redirects_rels_path_idx" ON "redirects_rels" USING btree ("path");
  CREATE INDEX "redirects_rels_pages_id_idx" ON "redirects_rels" USING btree ("pages_id");
  CREATE INDEX "redirects_rels_product_families_id_idx" ON "redirects_rels" USING btree ("product_families_id");
  CREATE INDEX "redirects_rels_articles_id_idx" ON "redirects_rels" USING btree ("articles_id");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_jobs_log_order_idx" ON "payload_jobs_log" USING btree ("_order");
  CREATE INDEX "payload_jobs_log_parent_id_idx" ON "payload_jobs_log" USING btree ("_parent_id");
  CREATE INDEX "payload_jobs_completed_at_idx" ON "payload_jobs" USING btree ("completed_at");
  CREATE INDEX "payload_jobs_total_tried_idx" ON "payload_jobs" USING btree ("total_tried");
  CREATE INDEX "payload_jobs_has_error_idx" ON "payload_jobs" USING btree ("has_error");
  CREATE INDEX "payload_jobs_task_slug_idx" ON "payload_jobs" USING btree ("task_slug");
  CREATE INDEX "payload_jobs_queue_idx" ON "payload_jobs" USING btree ("queue");
  CREATE INDEX "payload_jobs_wait_until_idx" ON "payload_jobs" USING btree ("wait_until");
  CREATE INDEX "payload_jobs_processing_idx" ON "payload_jobs" USING btree ("processing");
  CREATE INDEX "payload_jobs_updated_at_idx" ON "payload_jobs" USING btree ("updated_at");
  CREATE INDEX "payload_jobs_created_at_idx" ON "payload_jobs" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_pages_id_idx" ON "payload_locked_documents_rels" USING btree ("pages_id");
  CREATE INDEX "payload_locked_documents_rels_articles_id_idx" ON "payload_locked_documents_rels" USING btree ("articles_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_product_families_id_idx" ON "payload_locked_documents_rels" USING btree ("product_families_id");
  CREATE INDEX "payload_locked_documents_rels_products_id_idx" ON "payload_locked_documents_rels" USING btree ("products_id");
  CREATE INDEX "payload_locked_documents_rels_surfaces_id_idx" ON "payload_locked_documents_rels" USING btree ("surfaces_id");
  CREATE INDEX "payload_locked_documents_rels_documents_id_idx" ON "payload_locked_documents_rels" USING btree ("documents_id");
  CREATE INDEX "payload_locked_documents_rels_locations_id_idx" ON "payload_locked_documents_rels" USING btree ("locations_id");
  CREATE INDEX "payload_locked_documents_rels_quote_requests_id_idx" ON "payload_locked_documents_rels" USING btree ("quote_requests_id");
  CREATE INDEX "payload_locked_documents_rels_partners_id_idx" ON "payload_locked_documents_rels" USING btree ("partners_id");
  CREATE INDEX "payload_locked_documents_rels_points_transactions_id_idx" ON "payload_locked_documents_rels" USING btree ("points_transactions_id");
  CREATE INDEX "payload_locked_documents_rels_partner_files_id_idx" ON "payload_locked_documents_rels" USING btree ("partner_files_id");
  CREATE INDEX "payload_locked_documents_rels_rewards_id_idx" ON "payload_locked_documents_rels" USING btree ("rewards_id");
  CREATE INDEX "payload_locked_documents_rels_redemptions_id_idx" ON "payload_locked_documents_rels" USING btree ("redemptions_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_locked_documents_rels_rate_limits_id_idx" ON "payload_locked_documents_rels" USING btree ("rate_limits_id");
  CREATE INDEX "payload_locked_documents_rels_redirects_id_idx" ON "payload_locked_documents_rels" USING btree ("redirects_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_partners_id_idx" ON "payload_preferences_rels" USING btree ("partners_id");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "site_settings_social_order_idx" ON "site_settings_social" USING btree ("_order");
  CREATE INDEX "site_settings_social_parent_id_idx" ON "site_settings_social" USING btree ("_parent_id");
  CREATE INDEX "site_settings_seo_exclude_from_sitemap_order_idx" ON "site_settings_seo_exclude_from_sitemap" USING btree ("_order");
  CREATE INDEX "site_settings_seo_exclude_from_sitemap_parent_id_idx" ON "site_settings_seo_exclude_from_sitemap" USING btree ("_parent_id");
  CREATE INDEX "site_settings_lead_recipients_order_idx" ON "site_settings_lead_recipients" USING btree ("_order");
  CREATE INDEX "site_settings_lead_recipients_parent_id_idx" ON "site_settings_lead_recipients" USING btree ("_parent_id");
  CREATE INDEX "site_settings_logo_idx" ON "site_settings" USING btree ("logo_id");
  CREATE INDEX "site_settings_logo_dark_idx" ON "site_settings" USING btree ("logo_dark_id");
  CREATE INDEX "site_settings_seo_seo_og_image_idx" ON "site_settings" USING btree ("seo_og_image_id");
  CREATE UNIQUE INDEX "site_settings_locales_locale_parent_id_unique" ON "site_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "site_settings_locales_parent_id_idx" ON "site_settings_locales" USING btree ("_parent_id");
  CREATE INDEX "header_nav_order_idx" ON "header_nav" USING btree ("_order");
  CREATE INDEX "header_nav_parent_id_idx" ON "header_nav" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "header_nav_locales_locale_parent_id_unique" ON "header_nav_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_nav_locales_parent_id_idx" ON "header_nav_locales" USING btree ("_parent_id");
  CREATE INDEX "header_products_menu_footer_order_idx" ON "header_products_menu_footer" USING btree ("_order");
  CREATE INDEX "header_products_menu_footer_parent_id_idx" ON "header_products_menu_footer" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "header_products_menu_footer_locales_locale_parent_id_unique" ON "header_products_menu_footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_products_menu_footer_locales_parent_id_idx" ON "header_products_menu_footer_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "header_locales_locale_parent_id_unique" ON "header_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "header_locales_parent_id_idx" ON "header_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_links_order_idx" ON "footer_columns_links" USING btree ("_order");
  CREATE INDEX "footer_columns_links_parent_id_idx" ON "footer_columns_links" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_columns_links_locales_locale_parent_id_unique" ON "footer_columns_links_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_columns_links_locales_parent_id_idx" ON "footer_columns_links_locales" USING btree ("_parent_id");
  CREATE INDEX "footer_columns_order_idx" ON "footer_columns" USING btree ("_order");
  CREATE INDEX "footer_columns_parent_id_idx" ON "footer_columns" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_columns_locales_locale_parent_id_unique" ON "footer_columns_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_columns_locales_parent_id_idx" ON "footer_columns_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "footer_locales_locale_parent_id_unique" ON "footer_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "footer_locales_parent_id_idx" ON "footer_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_common_locales_locale_parent_id_unique" ON "ui_common_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_common_locales_parent_id_idx" ON "ui_common_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_order_list_locales_locale_parent_id_unique" ON "ui_order_list_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_order_list_locales_parent_id_idx" ON "ui_order_list_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_products_locales_locale_parent_id_unique" ON "ui_products_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_products_locales_parent_id_idx" ON "ui_products_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_finder_locales_locale_parent_id_unique" ON "ui_finder_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_finder_locales_parent_id_idx" ON "ui_finder_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_calculator_locales_locale_parent_id_unique" ON "ui_calculator_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_calculator_locales_parent_id_idx" ON "ui_calculator_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_locations_locales_locale_parent_id_unique" ON "ui_locations_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_locations_locales_parent_id_idx" ON "ui_locations_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_quote_locales_locale_parent_id_unique" ON "ui_quote_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_quote_locales_parent_id_idx" ON "ui_quote_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_technician_locales_locale_parent_id_unique" ON "ui_technician_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_technician_locales_parent_id_idx" ON "ui_technician_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_loyalty_locales_locale_parent_id_unique" ON "ui_loyalty_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_loyalty_locales_parent_id_idx" ON "ui_loyalty_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_account_locales_locale_parent_id_unique" ON "ui_account_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_account_locales_parent_id_idx" ON "ui_account_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_partner_locales_locale_parent_id_unique" ON "ui_partner_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_partner_locales_parent_id_idx" ON "ui_partner_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "ui_articles_locales_locale_parent_id_unique" ON "ui_articles_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "ui_articles_locales_parent_id_idx" ON "ui_articles_locales" USING btree ("_parent_id");
  CREATE INDEX "loyalty_settings_steps_order_idx" ON "loyalty_settings_steps" USING btree ("_order");
  CREATE INDEX "loyalty_settings_steps_parent_id_idx" ON "loyalty_settings_steps" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "loyalty_settings_steps_locales_locale_parent_id_unique" ON "loyalty_settings_steps_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "loyalty_settings_steps_locales_parent_id_idx" ON "loyalty_settings_steps_locales" USING btree ("_parent_id");
  CREATE INDEX "loyalty_settings_faq_order_idx" ON "loyalty_settings_faq" USING btree ("_order");
  CREATE INDEX "loyalty_settings_faq_parent_id_idx" ON "loyalty_settings_faq" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "loyalty_settings_faq_locales_locale_parent_id_unique" ON "loyalty_settings_faq_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "loyalty_settings_faq_locales_parent_id_idx" ON "loyalty_settings_faq_locales" USING btree ("_parent_id");
  CREATE INDEX "loyalty_settings_partner_types_order_idx" ON "loyalty_settings_partner_types" USING btree ("_order");
  CREATE INDEX "loyalty_settings_partner_types_parent_id_idx" ON "loyalty_settings_partner_types" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "loyalty_settings_partner_types_locales_locale_parent_id_uniq" ON "loyalty_settings_partner_types_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "loyalty_settings_partner_types_locales_parent_id_idx" ON "loyalty_settings_partner_types_locales" USING btree ("_parent_id");
  CREATE INDEX "loyalty_settings_rules_tiers_order_idx" ON "loyalty_settings_rules_tiers" USING btree ("_order");
  CREATE INDEX "loyalty_settings_rules_tiers_parent_id_idx" ON "loyalty_settings_rules_tiers" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "loyalty_settings_rules_tiers_locales_locale_parent_id_unique" ON "loyalty_settings_rules_tiers_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "loyalty_settings_rules_tiers_locales_parent_id_idx" ON "loyalty_settings_rules_tiers_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "loyalty_settings_locales_locale_parent_id_unique" ON "loyalty_settings_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "loyalty_settings_locales_parent_id_idx" ON "loyalty_settings_locales" USING btree ("_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_hero" CASCADE;
  DROP TABLE "pages_blocks_hero_locales" CASCADE;
  DROP TABLE "pages_blocks_stats_items" CASCADE;
  DROP TABLE "pages_blocks_stats_items_locales" CASCADE;
  DROP TABLE "pages_blocks_stats" CASCADE;
  DROP TABLE "pages_blocks_families_list" CASCADE;
  DROP TABLE "pages_blocks_families_list_locales" CASCADE;
  DROP TABLE "pages_blocks_surface_finder" CASCADE;
  DROP TABLE "pages_blocks_surface_finder_locales" CASCADE;
  DROP TABLE "pages_blocks_calculator" CASCADE;
  DROP TABLE "pages_blocks_calculator_locales" CASCADE;
  DROP TABLE "pages_blocks_network_map" CASCADE;
  DROP TABLE "pages_blocks_network_map_locales" CASCADE;
  DROP TABLE "pages_blocks_locations_directory" CASCADE;
  DROP TABLE "pages_blocks_steps_items" CASCADE;
  DROP TABLE "pages_blocks_steps_items_locales" CASCADE;
  DROP TABLE "pages_blocks_steps" CASCADE;
  DROP TABLE "pages_blocks_steps_locales" CASCADE;
  DROP TABLE "pages_blocks_feature_tags" CASCADE;
  DROP TABLE "pages_blocks_feature_tags_locales" CASCADE;
  DROP TABLE "pages_blocks_feature" CASCADE;
  DROP TABLE "pages_blocks_feature_locales" CASCADE;
  DROP TABLE "pages_blocks_latest_articles" CASCADE;
  DROP TABLE "pages_blocks_latest_articles_locales" CASCADE;
  DROP TABLE "pages_blocks_articles_index" CASCADE;
  DROP TABLE "pages_blocks_cta" CASCADE;
  DROP TABLE "pages_blocks_cta_locales" CASCADE;
  DROP TABLE "pages_blocks_rich_text" CASCADE;
  DROP TABLE "pages_blocks_rich_text_locales" CASCADE;
  DROP TABLE "pages_blocks_cards_items" CASCADE;
  DROP TABLE "pages_blocks_cards_items_locales" CASCADE;
  DROP TABLE "pages_blocks_cards" CASCADE;
  DROP TABLE "pages_blocks_cards_locales" CASCADE;
  DROP TABLE "pages_blocks_timeline_items" CASCADE;
  DROP TABLE "pages_blocks_timeline_items_locales" CASCADE;
  DROP TABLE "pages_blocks_timeline" CASCADE;
  DROP TABLE "pages_blocks_timeline_locales" CASCADE;
  DROP TABLE "pages_blocks_checklist_items" CASCADE;
  DROP TABLE "pages_blocks_checklist_items_locales" CASCADE;
  DROP TABLE "pages_blocks_checklist" CASCADE;
  DROP TABLE "pages_blocks_checklist_locales" CASCADE;
  DROP TABLE "pages_blocks_definitions_items" CASCADE;
  DROP TABLE "pages_blocks_definitions_items_locales" CASCADE;
  DROP TABLE "pages_blocks_definitions" CASCADE;
  DROP TABLE "pages_blocks_definitions_locales" CASCADE;
  DROP TABLE "pages_blocks_documents" CASCADE;
  DROP TABLE "pages_blocks_documents_locales" CASCADE;
  DROP TABLE "pages_blocks_media" CASCADE;
  DROP TABLE "pages_blocks_media_locales" CASCADE;
  DROP TABLE "pages_blocks_quote_form_project_types" CASCADE;
  DROP TABLE "pages_blocks_quote_form_project_types_locales" CASCADE;
  DROP TABLE "pages_blocks_quote_form" CASCADE;
  DROP TABLE "pages_blocks_technician_form_specialties" CASCADE;
  DROP TABLE "pages_blocks_technician_form_specialties_locales" CASCADE;
  DROP TABLE "pages_blocks_technician_form" CASCADE;
  DROP TABLE "pages_blocks_technician_form_locales" CASCADE;
  DROP TABLE "pages_blocks_loyalty_program_show" CASCADE;
  DROP TABLE "pages_blocks_loyalty_program" CASCADE;
  DROP TABLE "pages_blocks_contact_details" CASCADE;
  DROP TABLE "pages_blocks_contact_details_locales" CASCADE;
  DROP TABLE "pages" CASCADE;
  DROP TABLE "pages_locales" CASCADE;
  DROP TABLE "pages_rels" CASCADE;
  DROP TABLE "_pages_v_blocks_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_hero_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_items" CASCADE;
  DROP TABLE "_pages_v_blocks_stats_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_stats" CASCADE;
  DROP TABLE "_pages_v_blocks_families_list" CASCADE;
  DROP TABLE "_pages_v_blocks_families_list_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_surface_finder" CASCADE;
  DROP TABLE "_pages_v_blocks_surface_finder_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_calculator" CASCADE;
  DROP TABLE "_pages_v_blocks_calculator_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_network_map" CASCADE;
  DROP TABLE "_pages_v_blocks_network_map_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_locations_directory" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_items" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_steps" CASCADE;
  DROP TABLE "_pages_v_blocks_steps_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_tags" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_tags_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_feature" CASCADE;
  DROP TABLE "_pages_v_blocks_feature_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_articles" CASCADE;
  DROP TABLE "_pages_v_blocks_latest_articles_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_articles_index" CASCADE;
  DROP TABLE "_pages_v_blocks_cta" CASCADE;
  DROP TABLE "_pages_v_blocks_cta_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text" CASCADE;
  DROP TABLE "_pages_v_blocks_rich_text_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_cards_items" CASCADE;
  DROP TABLE "_pages_v_blocks_cards_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_cards" CASCADE;
  DROP TABLE "_pages_v_blocks_cards_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_items" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline" CASCADE;
  DROP TABLE "_pages_v_blocks_timeline_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_checklist_items" CASCADE;
  DROP TABLE "_pages_v_blocks_checklist_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_checklist" CASCADE;
  DROP TABLE "_pages_v_blocks_checklist_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_definitions_items" CASCADE;
  DROP TABLE "_pages_v_blocks_definitions_items_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_definitions" CASCADE;
  DROP TABLE "_pages_v_blocks_definitions_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_documents" CASCADE;
  DROP TABLE "_pages_v_blocks_documents_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_media" CASCADE;
  DROP TABLE "_pages_v_blocks_media_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_quote_form_project_types" CASCADE;
  DROP TABLE "_pages_v_blocks_quote_form_project_types_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_quote_form" CASCADE;
  DROP TABLE "_pages_v_blocks_technician_form_specialties" CASCADE;
  DROP TABLE "_pages_v_blocks_technician_form_specialties_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_technician_form" CASCADE;
  DROP TABLE "_pages_v_blocks_technician_form_locales" CASCADE;
  DROP TABLE "_pages_v_blocks_loyalty_program_show" CASCADE;
  DROP TABLE "_pages_v_blocks_loyalty_program" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details" CASCADE;
  DROP TABLE "_pages_v_blocks_contact_details_locales" CASCADE;
  DROP TABLE "_pages_v" CASCADE;
  DROP TABLE "_pages_v_locales" CASCADE;
  DROP TABLE "_pages_v_rels" CASCADE;
  DROP TABLE "articles" CASCADE;
  DROP TABLE "articles_locales" CASCADE;
  DROP TABLE "_articles_v" CASCADE;
  DROP TABLE "_articles_v_locales" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "product_families" CASCADE;
  DROP TABLE "product_families_locales" CASCADE;
  DROP TABLE "product_families_rels" CASCADE;
  DROP TABLE "_product_families_v" CASCADE;
  DROP TABLE "_product_families_v_locales" CASCADE;
  DROP TABLE "_product_families_v_rels" CASCADE;
  DROP TABLE "products_pack_sizes" CASCADE;
  DROP TABLE "products" CASCADE;
  DROP TABLE "products_locales" CASCADE;
  DROP TABLE "surfaces" CASCADE;
  DROP TABLE "surfaces_locales" CASCADE;
  DROP TABLE "surfaces_rels" CASCADE;
  DROP TABLE "documents" CASCADE;
  DROP TABLE "documents_locales" CASCADE;
  DROP TABLE "locations_phones" CASCADE;
  DROP TABLE "locations_phones_locales" CASCADE;
  DROP TABLE "locations_hours" CASCADE;
  DROP TABLE "locations_hours_locales" CASCADE;
  DROP TABLE "locations" CASCADE;
  DROP TABLE "locations_locales" CASCADE;
  DROP TABLE "quote_requests_items" CASCADE;
  DROP TABLE "quote_requests" CASCADE;
  DROP TABLE "partners_sessions" CASCADE;
  DROP TABLE "partners" CASCADE;
  DROP TABLE "partners_texts" CASCADE;
  DROP TABLE "points_transactions" CASCADE;
  DROP TABLE "partner_files" CASCADE;
  DROP TABLE "rewards" CASCADE;
  DROP TABLE "rewards_locales" CASCADE;
  DROP TABLE "redemptions" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "rate_limits" CASCADE;
  DROP TABLE "redirects" CASCADE;
  DROP TABLE "redirects_rels" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_jobs_log" CASCADE;
  DROP TABLE "payload_jobs" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "site_settings_social" CASCADE;
  DROP TABLE "site_settings_seo_exclude_from_sitemap" CASCADE;
  DROP TABLE "site_settings_lead_recipients" CASCADE;
  DROP TABLE "site_settings" CASCADE;
  DROP TABLE "site_settings_locales" CASCADE;
  DROP TABLE "header_nav" CASCADE;
  DROP TABLE "header_nav_locales" CASCADE;
  DROP TABLE "header_products_menu_footer" CASCADE;
  DROP TABLE "header_products_menu_footer_locales" CASCADE;
  DROP TABLE "header" CASCADE;
  DROP TABLE "header_locales" CASCADE;
  DROP TABLE "footer_columns_links" CASCADE;
  DROP TABLE "footer_columns_links_locales" CASCADE;
  DROP TABLE "footer_columns" CASCADE;
  DROP TABLE "footer_columns_locales" CASCADE;
  DROP TABLE "footer" CASCADE;
  DROP TABLE "footer_locales" CASCADE;
  DROP TABLE "ui_common" CASCADE;
  DROP TABLE "ui_common_locales" CASCADE;
  DROP TABLE "ui_order_list" CASCADE;
  DROP TABLE "ui_order_list_locales" CASCADE;
  DROP TABLE "ui_products" CASCADE;
  DROP TABLE "ui_products_locales" CASCADE;
  DROP TABLE "ui_finder" CASCADE;
  DROP TABLE "ui_finder_locales" CASCADE;
  DROP TABLE "ui_calculator" CASCADE;
  DROP TABLE "ui_calculator_locales" CASCADE;
  DROP TABLE "ui_locations" CASCADE;
  DROP TABLE "ui_locations_locales" CASCADE;
  DROP TABLE "ui_quote" CASCADE;
  DROP TABLE "ui_quote_locales" CASCADE;
  DROP TABLE "ui_technician" CASCADE;
  DROP TABLE "ui_technician_locales" CASCADE;
  DROP TABLE "ui_loyalty" CASCADE;
  DROP TABLE "ui_loyalty_locales" CASCADE;
  DROP TABLE "ui_account" CASCADE;
  DROP TABLE "ui_account_locales" CASCADE;
  DROP TABLE "ui_partner" CASCADE;
  DROP TABLE "ui_partner_locales" CASCADE;
  DROP TABLE "ui_articles" CASCADE;
  DROP TABLE "ui_articles_locales" CASCADE;
  DROP TABLE "loyalty_settings_steps" CASCADE;
  DROP TABLE "loyalty_settings_steps_locales" CASCADE;
  DROP TABLE "loyalty_settings_faq" CASCADE;
  DROP TABLE "loyalty_settings_faq_locales" CASCADE;
  DROP TABLE "loyalty_settings_partner_types" CASCADE;
  DROP TABLE "loyalty_settings_partner_types_locales" CASCADE;
  DROP TABLE "loyalty_settings_rules_tiers" CASCADE;
  DROP TABLE "loyalty_settings_rules_tiers_locales" CASCADE;
  DROP TABLE "loyalty_settings" CASCADE;
  DROP TABLE "loyalty_settings_locales" CASCADE;
  DROP TYPE "public"."_locales";
  DROP TYPE "public"."enum_pages_blocks_hero_pattern";
  DROP TYPE "public"."enum_pages_blocks_stats_items_metric";
  DROP TYPE "public"."enum_pages_blocks_families_list_variant";
  DROP TYPE "public"."enum_pages_blocks_articles_index_audience";
  DROP TYPE "public"."enum_pages_blocks_cta_pattern";
  DROP TYPE "public"."enum_pages_blocks_rich_text_width";
  DROP TYPE "public"."enum_pages_blocks_cards_items_icon";
  DROP TYPE "public"."enum_pages_blocks_cards_columns";
  DROP TYPE "public"."enum_pages_blocks_loyalty_program_show";
  DROP TYPE "public"."enum_pages_status";
  DROP TYPE "public"."enum__pages_v_blocks_hero_pattern";
  DROP TYPE "public"."enum__pages_v_blocks_stats_items_metric";
  DROP TYPE "public"."enum__pages_v_blocks_families_list_variant";
  DROP TYPE "public"."enum__pages_v_blocks_articles_index_audience";
  DROP TYPE "public"."enum__pages_v_blocks_cta_pattern";
  DROP TYPE "public"."enum__pages_v_blocks_rich_text_width";
  DROP TYPE "public"."enum__pages_v_blocks_cards_items_icon";
  DROP TYPE "public"."enum__pages_v_blocks_cards_columns";
  DROP TYPE "public"."enum__pages_v_blocks_loyalty_program_show";
  DROP TYPE "public"."enum__pages_v_version_status";
  DROP TYPE "public"."enum__pages_v_published_locale";
  DROP TYPE "public"."enum_articles_review_status";
  DROP TYPE "public"."enum_articles_audience";
  DROP TYPE "public"."enum_articles_status";
  DROP TYPE "public"."enum__articles_v_version_review_status";
  DROP TYPE "public"."enum__articles_v_version_audience";
  DROP TYPE "public"."enum__articles_v_version_status";
  DROP TYPE "public"."enum__articles_v_published_locale";
  DROP TYPE "public"."enum_product_families_icon";
  DROP TYPE "public"."enum_product_families_status";
  DROP TYPE "public"."enum__product_families_v_version_icon";
  DROP TYPE "public"."enum__product_families_v_version_status";
  DROP TYPE "public"."enum__product_families_v_published_locale";
  DROP TYPE "public"."enum_products_pack_sizes_unit";
  DROP TYPE "public"."enum_surfaces_icon";
  DROP TYPE "public"."enum_documents_kind";
  DROP TYPE "public"."enum_locations_type";
  DROP TYPE "public"."enum_quote_requests_partner_role";
  DROP TYPE "public"."enum_quote_requests_preferred_channel";
  DROP TYPE "public"."enum_quote_requests_status";
  DROP TYPE "public"."enum_quote_requests_notification";
  DROP TYPE "public"."enum_partners_partner_type";
  DROP TYPE "public"."enum_partners_status";
  DROP TYPE "public"."enum_partners_locale";
  DROP TYPE "public"."enum_points_transactions_kind";
  DROP TYPE "public"."enum_points_transactions_status";
  DROP TYPE "public"."enum_points_transactions_source";
  DROP TYPE "public"."enum_partner_files_kind";
  DROP TYPE "public"."enum_redemptions_status";
  DROP TYPE "public"."enum_users_role";
  DROP TYPE "public"."enum_redirects_to_type";
  DROP TYPE "public"."enum_redirects_type";
  DROP TYPE "public"."enum_payload_jobs_log_task_slug";
  DROP TYPE "public"."enum_payload_jobs_log_state";
  DROP TYPE "public"."enum_payload_jobs_task_slug";
  DROP TYPE "public"."enum_site_settings_social_platform";
  DROP TYPE "public"."enum_site_settings_seo_business_type";
  DROP TYPE "public"."enum_header_nav_menu";
  DROP TYPE "public"."enum_footer_columns_source";
  DROP TYPE "public"."enum_loyalty_settings_steps_icon";
  DROP TYPE "public"."enum_loyalty_settings_partner_types_key";
  DROP TYPE "public"."enum_loyalty_settings_rules_tiers_color";
  DROP TYPE "public"."enum_loyalty_settings_rules_basis";
  DROP TYPE "public"."enum_loyalty_settings_rules_customer_referral_mode";`)
}

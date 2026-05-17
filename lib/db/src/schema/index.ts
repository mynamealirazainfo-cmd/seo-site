import { pgTable, serial, text, timestamp, boolean, pgEnum, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const subscriberStatusEnum = pgEnum("subscriber_status", ["active", "unsubscribed"]);

export const newsletterSubscribersTable = pgTable("newsletter_subscribers", {
  id:           serial("id").primaryKey(),
  email:        text("email").notNull().unique(),
  firstName:    text("first_name"),
  status:       subscriberStatusEnum("status").notNull().default("active"),
  source:       text("source").default("portfolio"),
  welcomeSent:  boolean("welcome_sent").notNull().default(false),
  subscribedAt: timestamp("subscribed_at").notNull().defaultNow(),
  updatedAt:    timestamp("updated_at").notNull().defaultNow(),
});

export const insertSubscriberSchema = createInsertSchema(newsletterSubscribersTable).omit({
  id: true, status: true, welcomeSent: true, subscribedAt: true, updatedAt: true,
});
export type InsertSubscriber = z.infer<typeof insertSubscriberSchema>;
export type Subscriber = typeof newsletterSubscribersTable.$inferSelect;

/* ─── Site Content (CMS) ─────────────────────────────────────── */
export const siteContentTable = pgTable("site_content", {
  section:   text("section").primaryKey(),
  data:      jsonb("data").notNull(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});
export type SiteContent = typeof siteContentTable.$inferSelect;

/* ─── Blog Posts ─────────────────────────────────────────────── */
export const blogPostStatusEnum = pgEnum("blog_post_status", ["draft", "published"]);

export const blogPostsTable = pgTable("blog_posts", {
  id:             serial("id").primaryKey(),
  slug:           text("slug").notNull().unique(),
  title:          text("title").notNull(),
  excerpt:        text("excerpt").notNull().default(""),
  body:           text("body").notNull().default(""),
  coverUrl:       text("cover_url"),
  gradient:       text("gradient").notNull().default("from-indigo-400 to-purple-500"),
  category:       text("category").notNull().default("SEO"),
  tags:           jsonb("tags").$type<string[]>().notNull().default([]),
  keyTakeaways:   jsonb("key_takeaways").$type<string[]>().notNull().default([]),
  status:         blogPostStatusEnum("status").notNull().default("draft"),
  seoTitle:       text("seo_title"),
  seoDescription: text("seo_description"),
  publishedAt:    timestamp("published_at"),
  createdAt:      timestamp("created_at").notNull().defaultNow(),
  updatedAt:      timestamp("updated_at").notNull().defaultNow(),
});

export const insertBlogPostSchema = createInsertSchema(blogPostsTable).omit({
  id: true, createdAt: true, updatedAt: true,
});
export type InsertBlogPost = z.infer<typeof insertBlogPostSchema>;
export type BlogPost = typeof blogPostsTable.$inferSelect;

/* ─── Contact Submissions ────────────────────────────────────── */
export const contactSubmissionsTable = pgTable("contact_submissions", {
  id:          serial("id").primaryKey(),
  name:        text("name").notNull(),
  email:       text("email").notNull(),
  subject:     text("subject").notNull(),
  message:     text("message").notNull(),
  projectType: text("project_type"),
  budget:      text("budget"),
  isRead:      boolean("is_read").notNull().default(false),
  isStarred:   boolean("is_starred").notNull().default(false),
  createdAt:   timestamp("created_at").notNull().defaultNow(),
});
export type ContactSubmission = typeof contactSubmissionsTable.$inferSelect;

/* ─── Portfolio Projects ─────────────────────────────────────── */
export const portfolioProjectsTable = pgTable("portfolio_projects", {
  id:                serial("id").primaryKey(),
  title:             text("title").notNull(),
  slug:              text("slug").notNull().unique(),
  client:            text("client").notNull(),
  clientType:        text("client_type"),
  industry:          text("industry"),
  category:          text("category").notNull().default("SEO"),
  tag:               text("tag"),
  timeline:          text("timeline"),
  gradient:          text("gradient").notNull().default("from-violet-500 to-indigo-600"),
  challenge:         text("challenge"),
  strategies:        jsonb("strategies").$type<string[]>().notNull().default([]),
  metrics:           jsonb("metrics").$type<{ label: string; before: number; after: number; suffix: string; prefix?: string }[]>().notNull().default([]),
  chartData:         jsonb("chart_data").$type<number[]>().notNull().default([]),
  chartLabel:        text("chart_label"),
  result:            text("result"),
  testimonialQuote:  text("testimonial_quote"),
  testimonialAuthor: text("testimonial_author"),
  testimonialRole:   text("testimonial_role"),
  coverImage:        text("cover_image"),
  isFeatured:        boolean("is_featured").notNull().default(false),
  isPublished:       boolean("is_published").notNull().default(true),
  sortOrder:         integer("sort_order").notNull().default(0),
  createdAt:         timestamp("created_at").notNull().defaultNow(),
  updatedAt:         timestamp("updated_at").notNull().defaultNow(),
});
export type PortfolioProject = typeof portfolioProjectsTable.$inferSelect;

/**
 * Sanity CMS Data Migration Script (Stage 3)
 * Reads normalized records from database/seeders/snapshot.json, uploads local images
 * from public/ to Sanity Asset CDN, and upserts all 12 document types idempotently.
 *
 * Usage:
 *   node scripts/migrate-to-sanity.mjs           # Execute live migration
 *   node scripts/migrate-to-sanity.mjs --dry-run # Validate mapping & assets without writing
 */

import fs from "node:fs";
import path from "node:path";
import { createClient } from "next-sanity";

const ROOT_DIR = process.cwd();
const isDryRun = process.argv.includes("--dry-run");

function loadEnvLocal() {
  const envPath = path.join(ROOT_DIR, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function toSlug(input) {
  return String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function sanitizeId(raw) {
  return String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

loadEnvLocal();

const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || "").trim();
const dataset = (process.env.NEXT_PUBLIC_SANITY_DATASET || "production").trim();
const apiVersion = (process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-01-01").trim();
const writeToken = (process.env.SANITY_API_WRITE_TOKEN || "").trim();

if (!projectId) {
  console.error("❌ Thiếu NEXT_PUBLIC_SANITY_PROJECT_ID trong .env.local");
  process.exit(1);
}

if (!isDryRun && !writeToken) {
  console.error(
    "❌ Thiếu SANITY_API_WRITE_TOKEN trong .env.local.\n" +
      "   Vào https://www.sanity.io/manage -> Project -> API -> Tokens -> Add API token (quyền Editor),\n" +
      "   sau đó dán vào SANITY_API_WRITE_TOKEN=\"...\" trong .env.local rồi chạy lại: npm run cms:migrate"
  );
  process.exit(1);
}

const client = isDryRun
  ? null
  : createClient({
      projectId,
      dataset,
      apiVersion,
      token: writeToken,
      useCdn: false,
    });

const snapshotPath = path.join(ROOT_DIR, "database", "seeders", "snapshot.json");
const snapshot = JSON.parse(fs.readFileSync(snapshotPath, "utf8"));

const uploadedAssetsCache = new Map();

async function uploadLocalImage(publicRelativeUrl, altText) {
  if (!publicRelativeUrl || typeof publicRelativeUrl !== "string") return undefined;
  const cleanRel = publicRelativeUrl.startsWith("/") ? publicRelativeUrl.slice(1) : publicRelativeUrl;
  const absPath = path.join(ROOT_DIR, "public", cleanRel);

  if (!fs.existsSync(absPath)) {
    console.warn(`   ⚠️ Không tìm thấy ảnh local: public/${cleanRel}`);
    return undefined;
  }

  if (isDryRun) {
    return {
      _type: "image",
      asset: { _type: "reference", _ref: `dryrun-asset-${sanitizeId(cleanRel)}` },
      ...(altText ? { alt: altText } : {}),
    };
  }

  if (uploadedAssetsCache.has(absPath)) {
    const assetId = uploadedAssetsCache.get(absPath);
    return {
      _type: "image",
      asset: { _type: "reference", _ref: assetId },
      ...(altText ? { alt: altText } : {}),
    };
  }

  const stream = fs.createReadStream(absPath);
  const asset = await client.assets.upload("image", stream, {
    filename: path.basename(absPath),
  });
  uploadedAssetsCache.set(absPath, asset._id);
  return {
    _type: "image",
    asset: { _type: "reference", _ref: asset._id },
    ...(altText ? { alt: altText } : {}),
  };
}

async function upsertDoc(doc) {
  if (isDryRun) return doc;
  return client.createOrReplace(doc);
}

async function runMigration() {
  console.log(
    isDryRun
      ? `🧪 [DRY-RUN] Kiểm tra map dữ liệu từ snapshot.json sang Sanity (${projectId}/${dataset})...`
      : `🚀 Bắt đầu Migrate dữ liệu lên Sanity (${projectId}/${dataset})...`
  );

  let totalDocs = 0;

  // 1. Settings (Singleton)
  if (snapshot.settings) {
    const s = snapshot.settings;
    await upsertDoc({
      _id: "system-settings",
      _type: "settings",
      hotline: s.hotline || "(+84) 769 361 960",
      zalo_url: s.zaloUrl || "https://zalo.me/0769361960",
      contact_email: s.contactEmail || "lyhuathithao@gmail.com",
      facebook_url: s.facebookUrl || "https://www.facebook.com/datawithly.official1",
      instagram_url: s.instagramUrl || "https://www.instagram.com/datawithly/",
      threads_url: s.threadsUrl || "https://www.threads.com/@datawithly",
      tiktok_url: s.tiktokUrl || "https://www.tiktok.com/@datawithly",
      announcement_bar: s.announcementBar || "",
      web_deploy_url: s.webDeployUrl || "https://datawithly.com",
      active_revalidation_env: s.activeRevalidationEnv === "LOCAL" ? "LOCAL" : "PROD",
    });
    totalDocs++;
    console.log("  ✅ settings (1 singleton)");
  }

  // 2. Mentor Profiles
  const mentorRefIds = [];
  for (const m of snapshot.mentors || []) {
    const mentorDocId = `mentor-${sanitizeId(m.id || toSlug(m.name))}`;
    const avatar = await uploadLocalImage(m.avatarUrl, m.name);
    await upsertDoc({
      _id: mentorDocId,
      _type: "mentor_profiles",
      name: m.name,
      title: m.title || m.role || "Lead Mentor",
      bio: m.bio || "",
      companies_worked: m.companiesWorked || (Array.isArray(m.companies) ? m.companies.join(", ") : ""),
      ...(avatar ? { avatar } : {}),
      linkedin_url: "https://www.linkedin.com/in/thao-ly-hua/",
      is_active: m.isActive !== false,
    });
    mentorRefIds.push(mentorDocId);
    totalDocs++;
  }
  console.log(`  ✅ mentor_profiles (${mentorRefIds.length})`);

  // 3. Blog Categories & Blog Posts
  const defaultAuthorId = mentorRefIds[0];
  const categoryMap = new Map();

  for (const b of snapshot.blogs || []) {
    const catTitle = (b.category || "Data Analytics").trim();
    const catSlug = toSlug(catTitle) || "data-analytics";
    if (!categoryMap.has(catSlug)) {
      const catDocId = `blog-cat-${catSlug}`;
      await upsertDoc({
        _id: catDocId,
        _type: "blog_categories",
        title: catTitle,
        slug: { _type: "slug", current: catSlug },
      });
      categoryMap.set(catSlug, catDocId);
      totalDocs++;
    }
  }
  console.log(`  ✅ blog_categories (${categoryMap.size})`);

  let blogCount = 0;
  for (const b of snapshot.blogs || []) {
    const slugVal = b.slug || toSlug(b.title);
    const catSlug = toSlug(b.category || "Data Analytics") || "data-analytics";
    const catDocId = categoryMap.get(catSlug);
    const thumb = await uploadLocalImage(b.coverImageUrl, b.title);

    await upsertDoc({
      _id: `blog-${sanitizeId(slugVal)}`,
      _type: "blog_posts",
      title: b.title,
      slug: { _type: "slug", current: slugVal },
      ...(catDocId ? { category: { _type: "reference", _ref: catDocId } } : {}),
      ...(thumb ? { thumbnail: thumb, cover_image: thumb } : {}),
      excerpt: b.excerpt || b.description || "",
      content_markdown: b.contentMarkdown || b.excerpt || "",
      ...(defaultAuthorId ? { author: { _type: "reference", _ref: defaultAuthorId } } : {}),
      published_at: b.publishedAt || "2026-03-01",
      is_active: b.isActive !== false,
    });
    blogCount++;
    totalDocs++;
  }
  console.log(`  ✅ blog_posts (${blogCount})`);

  // 4. Courses
  const courseIdToDocId = new Map();
  let courseCount = 0;
  for (const c of snapshot.courses || []) {
    const slugVal = c.slug || toSlug(c.title);
    const docId = `course-${sanitizeId(slugVal)}`;
    const cover = await uploadLocalImage(c.coverImageUrl, c.title);

    await upsertDoc({
      _id: docId,
      _type: "courses",
      title: c.title,
      slug: { _type: "slug", current: slugVal },
      course_kind: c.courseKind || "Khóa học nền tảng",
      tag: c.tag || "",
      tagline: c.tagline || "",
      description: c.description || "",
      tuition_vnd: Number(c.tuitionVnd || 0),
      original_tuition_vnd: Number(c.originalTuitionVnd || c.tuitionVnd || 0),
      level: c.level || "Beginner",
      study_style: c.studyStyle || "Live Class",
      student_enrollment: Number(c.studentEnrollment || 200),
      total_sessions: Number(c.totalSessions || 12),
      sessions_per_week: 2,
      practice_count: Number(c.practiceCount || 0),
      capstone_count: Number(c.capstoneCount || 1),
      who_is_for: Array.isArray(c.whoIsFor) ? c.whoIsFor : [],
      outcomes: Array.isArray(c.outcomes) ? c.outcomes : [],
      input_requirement: c.inputRequirement || "",
      ...(cover ? { cover_image: cover } : {}),
      is_featured: Boolean(c.isFeatured),
      is_active: c.isActive !== false,
      sort_order: Number(c.sortOrder || courseCount + 1),
    });

    if (c.id) courseIdToDocId.set(c.id, docId);
    courseIdToDocId.set(slugVal, docId);
    courseCount++;
    totalDocs++;
  }
  console.log(`  ✅ courses (${courseCount})`);

  // 5. Curriculum (Grouped 1 Document per Course)
  const curriculumByCourse = new Map();
  for (const mod of snapshot.curriculum || []) {
    const key = mod.courseId;
    if (!key) continue;
    if (!curriculumByCourse.has(key)) {
      curriculumByCourse.set(key, []);
    }
    curriculumByCourse.get(key).push(mod);
  }

  let curCount = 0;
  for (const [courseKey, modules] of curriculumByCourse.entries()) {
    const courseDocId = courseIdToDocId.get(courseKey);
    if (!courseDocId) continue;

    const sorted = [...modules].sort(
      (a, b) => Number(a.sortOrder || a.moduleNumber || 0) - Number(b.sortOrder || b.moduleNumber || 0)
    );

    const sessions = sorted.map((mod, idx) => ({
      _key: `session-${idx + 1}`,
      _type: "sessionItem",
      week: Number(mod.weekNumber || mod.week || Math.floor(idx / 2) + 1),
      day: Number(mod.moduleNumber || mod.day || idx + 1),
      sessionTitle: mod.title || mod.sessionTitle || `Buổi ${idx + 1}`,
      sessionDesc: mod.summary || mod.sessionDesc || "",
      subContent: Array.isArray(mod.bulletPoints)
        ? mod.bulletPoints
        : Array.isArray(mod.subContent)
          ? mod.subContent
          : [],
    }));

    await upsertDoc({
      _id: `curriculum-${sanitizeId(courseKey)}`,
      _type: "curriculum",
      course: { _type: "reference", _ref: courseDocId },
      start_date: sorted[0]?.startDate || "",
      sessions,
    });
    curCount++;
    totalDocs++;
  }
  console.log(`  ✅ curriculum (${curCount} course plans, ${snapshot.curriculum?.length || 0} sessions)`);

  // 6. Packages & Pricing
  let pkgCount = 0;
  for (const p of snapshot.packages || []) {
    const slugVal = p.slug || toSlug(p.name);
    await upsertDoc({
      _id: `pkg-${sanitizeId(p.id || slugVal)}`,
      _type: "packages_pricing",
      name: p.name,
      slug: { _type: "slug", current: slugVal },
      original_price: Number(p.originalPrice || 0),
      sale_price: Number(p.salePrice || 0),
      package_type: p.packageType || "single",
      ...(courseIdToDocId.has(p.courseId)
        ? { course: { _type: "reference", _ref: courseIdToDocId.get(p.courseId) } }
        : {}),
      included_courses: (p.includedCourseIds || [])
        .filter((id) => courseIdToDocId.has(id))
        .map((id) => ({ _type: "reference", _key: sanitizeId(id), _ref: courseIdToDocId.get(id) })),
      badge: p.badge || "",
      features_list: Array.isArray(p.featuresList) ? p.featuresList : [],
      is_popular: Boolean(p.isPopular),
      is_active: p.isActive !== false,
      sort_order: Number(p.sortOrder || pkgCount + 1),
    });
    pkgCount++;
    totalDocs++;
  }
  console.log(`  ✅ packages_pricing (${pkgCount})`);

  // 7. Promotions
  let promoCount = 0;
  for (const pr of snapshot.promotions || []) {
    await upsertDoc({
      _id: `promo-${sanitizeId(pr.id || pr.code)}`,
      _type: "promotions",
      code: pr.code,
      title: pr.title,
      discount_type: pr.discountType || "PERCENT",
      discount_value: Number(pr.discountValue || 0),
      start_date: pr.startDate || "",
      end_date: pr.endDate || "",
      applicable_courses: pr.applicableCourses || "ALL",
      badge: pr.badge || "",
      is_active: pr.isActive !== false,
      sort_order: Number(pr.sortOrder || promoCount + 1),
    });
    promoCount++;
    totalDocs++;
  }
  console.log(`  ✅ promotions (${promoCount})`);

  // 8. Student Projects
  let projCount = 0;
  for (const sp of snapshot.projects || []) {
    const img = await uploadLocalImage(sp.imageUrl, sp.title);
    await upsertDoc({
      _id: `proj-${sanitizeId(sp.id || toSlug(sp.title))}`,
      _type: "student_projects",
      title: sp.title,
      category: sp.category || "E-commerce",
      author_name: sp.authorName || "Học viên LYDATA",
      tools: sp.tools || "",
      metrics: sp.metrics || "",
      ...(img ? { image: img } : {}),
      sort_order: Number(sp.sortOrder || projCount + 1),
      is_active: sp.isActive !== false,
    });
    projCount++;
    totalDocs++;
  }
  console.log(`  ✅ student_projects (${projCount})`);

  // 9. Testimonials
  let testiCount = 0;
  for (const t of snapshot.testimonials || []) {
    const courseDocId = courseIdToDocId.get(t.courseId);
    await upsertDoc({
      _id: `testi-${sanitizeId(t.id || `item-${testiCount + 1}`)}`,
      _type: "testimonials",
      student_name: t.studentName,
      role: t.role || t.studentRole || "",
      company: t.company || "",
      ...(courseDocId ? { course: { _type: "reference", _ref: courseDocId } } : {}),
      rating: Number(t.rating || 5),
      review_text: t.reviewText || t.comment || "",
      is_featured: Boolean(t.isFeatured),
      is_active: t.isActive !== false,
    });
    testiCount++;
    totalDocs++;
  }
  console.log(`  ✅ testimonials (${testiCount})`);

  // 10. FAQs
  let faqCount = 0;
  for (const f of snapshot.faqs || []) {
    await upsertDoc({
      _id: `faq-${sanitizeId(f.id || `item-${faqCount + 1}`)}`,
      _type: "faqs",
      category: f.category || "CHUNG",
      question: f.question,
      answer: f.answer,
      is_active: f.isActive !== false,
      sort_order: Number(f.sortOrder || faqCount + 1),
    });
    faqCount++;
    totalDocs++;
  }
  console.log(`  ✅ faqs (${faqCount})`);

  // 11. Trust Metrics
  let tmCount = 0;
  for (const tm of snapshot.trustMetrics || []) {
    await upsertDoc({
      _id: `metric-${sanitizeId(tm.metricKey || `item-${tmCount + 1}`)}`,
      _type: "trust_metrics",
      number_display: tm.numberDisplay,
      label: tm.label,
      icon_name: tm.iconName || "Star",
      is_active: tm.isActive !== false,
      sort_order: Number(tm.sortOrder || tmCount + 1),
    });
    tmCount++;
    totalDocs++;
  }
  console.log(`  ✅ trust_metrics (${tmCount})`);

  console.log(
    isDryRun
      ? `\n🎉 DRY-RUN HOÀN TẤT! Đã kiểm tra ${totalDocs} documents sẵn sàng migrate.`
      : `\n🎉 MIGRATE THÀNH CÔNG! Đã đồng bộ ${totalDocs} documents và ${uploadedAssetsCache.size} ảnh lên Sanity.`
  );
}

runMigration().catch((err) => {
  console.error("❌ Lỗi Migrate Sanity:", err.message || err);
  process.exit(1);
});

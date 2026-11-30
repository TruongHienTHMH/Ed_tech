/**
 * Sanity CMS Live Sync Client & Domain Mappers (Stage 4)
 * Queries Sanity Content Lake with `useCdn: false` for instant webhook revalidation,
 * maps all 12 restructured Sanity schemas to `lib/cms/types.ts`, and caches via LRUCacheManager.
 */

import { createClient } from "next-sanity";
import { createImageUrlBuilder } from "@sanity/image-url";
import { apiVersion, dataset, isSanityConfigured, projectId } from "@/sanity/env";
import { LRUCacheManager } from "./cache";
import type { GoogleSheetsSyncReport } from "./sheets-client";
import { SheetsClient } from "./sheets-client";
import {
  Course,
  CurriculumModule,
  PackagePricing,
  StudentProject,
  Promotion,
  Mentor,
  Testimonial,
  FAQ,
  TrustMetric,
  SystemSettings,
  BlogPost,
} from "./types";
import { resolveImageUrl } from "@/lib/constants/image-fallbacks";
import {
  seedMentor,
  seedSettings,
} from "@/data/seed-data";

const CACHE_KEY = "sanity_live_report";
const CACHE_TTL_MS = 5 * 60 * 1000;

interface SanityImageObject {
  _type?: "image";
  asset?: { _ref?: string; _type?: string; url?: string };
  hotspot?: Record<string, unknown>;
  crop?: Record<string, unknown>;
  alt?: string;
}

interface RawSanityPayload {
  courses?: Array<Record<string, unknown>>;
  curriculum?: Array<{
    _id: string;
    start_date?: string;
    courseId?: string;
    courseTitle?: string;
    sessions?: Array<{
      _key?: string;
      week?: number;
      day?: number;
      sessionTitle?: string;
      sessionDesc?: string;
      subContent?: string[];
    }>;
  }>;
  packages?: Array<Record<string, unknown>>;
  projects?: Array<Record<string, unknown>>;
  mentors?: Array<Record<string, unknown>>;
  testimonials?: Array<Record<string, unknown>>;
  faqs?: Array<Record<string, unknown>>;
  trustMetrics?: Array<Record<string, unknown>>;
  blogs?: Array<Record<string, unknown>>;
  promotions?: Array<Record<string, unknown>>;
  settings?: Record<string, unknown> | null;
}

const COMBINED_GROQ_QUERY = `{
  "courses": *[_type == "courses"] | order(sort_order asc){
    _id,
    title,
    "slug": slug.current,
    course_kind,
    tag,
    tagline,
    description,
    tuition_vnd,
    original_tuition_vnd,
    level,
    study_style,
    student_enrollment,
    total_sessions,
    sessions_per_week,
    practice_count,
    capstone_count,
    who_is_for,
    outcomes,
    input_requirement,
    cover_image,
    "coverImageUrl": cover_image.asset->url,
    is_featured,
    is_active,
    sort_order
  },
  "curriculum": *[_type == "curriculum"]{
    _id,
    start_date,
    "courseId": course->slug.current,
    "courseTitle": course->title,
    sessions
  },
  "packages": *[_type == "packages_pricing"] | order(sort_order asc){
    _id,
    name,
    "slug": slug.current,
    original_price,
    sale_price,
    package_type,
    "courseId": course->slug.current,
    "includedCourseIds": included_courses[]->slug.current,
    badge,
    features_list,
    is_popular,
    is_active,
    sort_order
  },
  "projects": *[_type == "student_projects"] | order(sort_order asc){
    _id,
    title,
    category,
    author_name,
    tools,
    metrics,
    image,
    "imageUrl": image.asset->url,
    sort_order,
    is_active
  },
  "mentors": *[_type == "mentor_profiles"]{
    _id,
    name,
    title,
    bio,
    companies_worked,
    avatar,
    "avatarUrl": avatar.asset->url,
    linkedin_url,
    is_active
  },
  "testimonials": *[_type == "testimonials"]{
    _id,
    student_name,
    role,
    company,
    avatar,
    "avatarUrl": avatar.asset->url,
    "courseId": course->slug.current,
    rating,
    review_text,
    is_featured,
    is_active
  },
  "faqs": *[_type == "faqs"] | order(sort_order asc){
    _id,
    category,
    question,
    answer,
    is_active,
    sort_order
  },
  "trustMetrics": *[_type == "trust_metrics"] | order(sort_order asc){
    _id,
    number_display,
    label,
    icon_name,
    is_active,
    sort_order
  },
  "blogs": *[_type == "blog_posts"] | order(published_at desc){
    _id,
    title,
    "slug": slug.current,
    "category": category->title,
    excerpt,
    content_markdown,
    published_at,
    is_active,
    thumbnail,
    cover_image,
    "thumbnailUrl": thumbnail.asset->url,
    "coverImageUrl": cover_image.asset->url,
    "authorName": author->name,
    "authorAvatarUrl": author->avatar.asset->url
  },
  "promotions": *[_type == "promotions"] | order(sort_order asc){
    _id,
    code,
    title,
    discount_type,
    discount_value,
    start_date,
    end_date,
    applicable_courses,
    badge,
    is_active,
    sort_order
  },
  "settings": *[_type == "settings"][0]
}`;

const builder = isSanityConfigured
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

function buildSanityImageUrl(
  imgObj: unknown,
  directUrl: unknown,
  fallbackType: "course" | "project" | "blog" | "mentor" | "avatar",
  fallbackKey: string | number
): string {
  if (builder && imgObj && typeof imgObj === "object" && (imgObj as SanityImageObject).asset) {
    try {
      return builder.image(imgObj as SanityImageObject).auto("format").quality(85).url();
    } catch {
      // Fallback to directUrl below
    }
  }
  if (typeof directUrl === "string" && directUrl.trim()) {
    return directUrl.trim();
  }
  return resolveImageUrl(undefined, fallbackType, fallbackKey);
}

export class SanityClient {
  private static getClient() {
    return createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
      token: process.env.SANITY_API_READ_TOKEN || undefined,
      perspective: "published",
    });
  }

  public static async getLiveSyncReport(forceRefresh = false): Promise<GoogleSheetsSyncReport> {
    if (!forceRefresh) {
      const cached = LRUCacheManager.get<GoogleSheetsSyncReport>(CACHE_KEY);
      if (cached) return cached;
    }

    if (!isSanityConfigured) {
      return SheetsClient.getLiveSyncReport(forceRefresh);
    }

    const startTime = Date.now();
    try {
      const client = this.getClient();
      const raw = await client.fetch<RawSanityPayload>(
        COMBINED_GROQ_QUERY,
        {},
        forceRefresh
          ? { cache: "no-store" }
          : {
              next: { tags: ["cms", "sanity"] },
            }
      );

      // If Sanity dataset has no courses yet (e.g. before migration), gracefully fallback
      if (!raw || !Array.isArray(raw.courses) || raw.courses.length === 0) {
        return SheetsClient.getLiveSyncReport(forceRefresh);
      }

      const courses: Course[] = raw.courses.map((c, idx) => {
        const slug = String(c.slug || `course-${idx + 1}`);
        return {
          id: slug,
          title: String(c.title || ""),
          slug,
          courseKind: String(c.course_kind || "Khóa học nền tảng"),
          tag: String(c.tag || "Data"),
          tagline: String(c.tagline || ""),
          description: String(c.description || ""),
          tuitionVnd: Number(c.tuition_vnd || 0),
          originalTuitionVnd: c.original_tuition_vnd ? Number(c.original_tuition_vnd) : undefined,
          totalSessions: Number(c.total_sessions || 12),
          practiceCount: c.practice_count !== undefined ? Number(c.practice_count) : 0,
          capstoneCount: c.capstone_count !== undefined ? Number(c.capstone_count) : 1,
          level: (c.level as Course["level"]) || "Beginner",
          studyStyle: c.study_style ? String(c.study_style) : "Live Class",
          studentEnrollment: c.student_enrollment ? Number(c.student_enrollment) : 200,
          whoIsFor: Array.isArray(c.who_is_for) ? c.who_is_for.map(String) : [],
          outcomes: Array.isArray(c.outcomes) ? c.outcomes.map(String) : [],
          inputRequirement: c.input_requirement ? String(c.input_requirement) : "",
          coverImageUrl: buildSanityImageUrl(c.cover_image, c.coverImageUrl, "course", slug),
          isActive: c.is_active !== false,
          isFeatured: Boolean(c.is_featured),
          sortOrder: Number(c.sort_order || idx + 1),
        };
      });

      const curriculum: CurriculumModule[] = [];
      for (const plan of raw.curriculum || []) {
        const cId = String(plan.courseId || "");
        if (!cId || !Array.isArray(plan.sessions)) continue;
        plan.sessions.forEach((s, idx) => {
          const weekNum = Number(s.week || Math.floor(idx / 2) + 1);
          const dayNum = Number(s.day || idx + 1);
          const title = String(s.sessionTitle || `Buổi ${dayNum}`);
          const desc = String(s.sessionDesc || "");
          const bullets = Array.isArray(s.subContent) ? s.subContent.map(String) : [];

          curriculum.push({
            id: `${plan._id}-${s._key || idx}`,
            courseId: cId,
            courseName: plan.courseTitle || "",
            startDate: plan.start_date || "",
            week: weekNum,
            weekNumber: weekNum,
            weekLabel: `Tuần ${weekNum}`,
            day: dayNum,
            moduleNumber: dayNum,
            sessionTitle: title,
            title,
            sessionDesc: desc,
            summary: desc,
            subContent: bullets,
            bulletPoints: bullets,
            duration: "",
            durationHours: 0,
            sortOrder: dayNum,
          });
        });
      }

      const packages: PackagePricing[] = (raw.packages || []).map((p, idx) => {
        const slug = String(p.slug || `pkg-${idx + 1}`);
        const orig = Number(p.original_price || 0);
        const sale = Number(p.sale_price || 0);
        return {
          id: String(p._id || slug),
          packageId: slug,
          slug,
          name: String(p.name || ""),
          packageType: p.package_type === "combo" ? "combo" : "single",
          courseId: p.courseId ? String(p.courseId) : undefined,
          includedCourseIds: Array.isArray(p.includedCourseIds)
            ? p.includedCourseIds.filter(Boolean).map(String)
            : [],
          originalPrice: orig,
          salePrice: sale,
          originalPriceVnd: orig,
          salePriceVnd: sale,
          discountAmountVnd: Math.max(0, orig - sale),
          badge: p.badge ? String(p.badge) : undefined,
          featuresList: Array.isArray(p.features_list) ? p.features_list.map(String) : [],
          isPopular: Boolean(p.is_popular),
          isActive: p.is_active !== false,
          sortOrder: Number(p.sort_order || idx + 1),
        };
      });

      const studentProjects: StudentProject[] = (raw.projects || []).map((sp, idx) => {
        const pid = String(sp._id || `proj-${idx + 1}`);
        return {
          id: pid,
          projectId: pid,
          title: String(sp.title || ""),
          category: String(sp.category || "E-commerce"),
          authorName: String(sp.author_name || "Học viên LYDATA"),
          tools: Array.isArray(sp.tools)
            ? sp.tools.map(String)
            : String(sp.tools || "")
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean),
          metrics: String(sp.metrics || ""),
          imageUrl: buildSanityImageUrl(sp.image, sp.imageUrl, "project", idx),
          sortOrder: Number(sp.sort_order || idx + 1),
          isActive: sp.is_active !== false,
        };
      });

      const mentors: Mentor[] = (raw.mentors || []).map((m, idx) => {
        const companiesStr = String(m.companies_worked || "MoMo, Tiki, ACB");
        const role = String(m.title || "Lead Mentor");
        const rawLinkedin = String(m.linkedin_url || "").trim();
        return {
          id: String(m._id || `mentor-${idx + 1}`),
          name: String(m.name || seedMentor.name),
          role,
          title: role,
          bio: String(m.bio || seedMentor.bio),
          avatarUrl: buildSanityImageUrl(m.avatar, m.avatarUrl, "mentor", "hua-thao-ly"),
          companies: companiesStr.split(",").map((c) => c.trim()).filter(Boolean),
          companiesWorked: companiesStr,
          linkedinUrl:
            rawLinkedin && rawLinkedin.includes("linkedin.com")
              ? rawLinkedin
              : "https://www.linkedin.com/in/thao-ly-hua/",
          experienceYears: 5,
          isActive: m.is_active !== false,
        };
      });

      const testimonials: Testimonial[] = (raw.testimonials || []).map((t, idx) => ({
        id: String(t._id || `testi-${idx + 1}`),
        studentName: String(t.student_name || `Học viên ${idx + 1}`),
        studentRole: String(t.role || "Học viên"),
        role: String(t.role || "Học viên"),
        company: String(t.company || ""),
        courseId: String(t.courseId || "ALL"),
        rating: Number(t.rating || 5),
        comment: String(t.review_text || ""),
        reviewText: String(t.review_text || ""),
        avatarUrl: buildSanityImageUrl(t.avatar, t.avatarUrl, "avatar", idx),
        isFeatured: Boolean(t.is_featured),
        isActive: t.is_active !== false,
      }));

      const faqs: FAQ[] = (raw.faqs || []).map((f, idx) => ({
        id: String(f._id || `faq-${idx + 1}`),
        category: String(f.category || "CHUNG"),
        question: String(f.question || ""),
        answer: String(f.answer || ""),
        isActive: f.is_active !== false,
        sortOrder: Number(f.sort_order || idx + 1),
      }));

      const trustMetrics: TrustMetric[] = (raw.trustMetrics || []).map((tm, idx) => ({
        metricKey: String(tm._id || `metric-${idx + 1}`),
        numberDisplay: String(tm.number_display || "0"),
        label: String(tm.label || ""),
        iconName: String(tm.icon_name || "Star"),
        isActive: tm.is_active !== false,
        sortOrder: Number(tm.sort_order || idx + 1),
      }));

      const blogPosts: BlogPost[] = (raw.blogs || []).map((b, idx) => {
        const slug = String(b.slug || `blog-${idx + 1}`);
        const thumbUrl = buildSanityImageUrl(
          b.thumbnail || b.cover_image,
          b.thumbnailUrl || b.coverImageUrl,
          "blog",
          slug
        );
        const coverUrl = buildSanityImageUrl(
          b.cover_image || b.thumbnail,
          b.coverImageUrl || b.thumbnailUrl,
          "blog",
          slug
        );
        const excerpt = String(b.excerpt || "");
        return {
          id: String(b._id || slug),
          title: String(b.title || ""),
          slug,
          category: String(b.category || "Data Analytics"),
          description: excerpt,
          excerpt,
          contentMarkdown: String(b.content_markdown || excerpt),
          thumbnailUrl: thumbUrl,
          coverImageUrl: coverUrl,
          authorName: String(b.authorName || "Hứa Thảo Lý"),
          authorAvatarUrl: b.authorAvatarUrl ? String(b.authorAvatarUrl) : "/assets/mentor/ly.png",
          publishedAt: String(b.published_at || new Date().toISOString().split("T")[0]),
          isActive: b.is_active !== false,
        };
      });

      const promotions: Promotion[] = (raw.promotions || []).map((pr, idx) => ({
        id: String(pr._id || `promo-${idx + 1}`),
        code: String(pr.code || ""),
        title: String(pr.title || ""),
        discountType: (pr.discount_type as Promotion["discountType"]) || "PERCENT",
        discountValue: Number(pr.discount_value || 0),
        startDate: String(pr.start_date || ""),
        endDate: String(pr.end_date || ""),
        applicableCourses: String(pr.applicable_courses || "ALL"),
        badge: pr.badge ? String(pr.badge) : undefined,
        isActive: pr.is_active !== false,
        sortOrder: Number(pr.sort_order || idx + 1),
      }));

      const rawSet = raw.settings || {};
      const settings: SystemSettings = {
        hotline: String(rawSet.hotline || seedSettings.hotline),
        zaloUrl: String(rawSet.zalo_url || seedSettings.zaloUrl),
        contactEmail: String(rawSet.contact_email || seedSettings.contactEmail),
        tiktokUrl: String(rawSet.tiktok_url || seedSettings.tiktokUrl),
        facebookUrl: String(rawSet.facebook_url || seedSettings.facebookUrl),
        instagramUrl: String(rawSet.instagram_url || seedSettings.instagramUrl),
        threadsUrl: String(rawSet.threads_url || seedSettings.threadsUrl),
        announcementBar: String(rawSet.announcement_bar || seedSettings.announcementBar),
        revalidationUrl: String(rawSet.web_deploy_url || seedSettings.revalidationUrl || ""),
      };

      const activeCount = courses.filter((c) => c.isActive).length;

      const report: GoogleSheetsSyncReport = {
        ok: true,
        source: "sanity_live",
        message: "Đồng bộ dữ liệu trực tiếp từ Sanity CMS thành công.",
        latencyMs: Date.now() - startTime,
        fetchedAt: new Date().toISOString(),
        totalCourses: courses.length,
        activeCourses: activeCount,
        archivedCourses: courses.length - activeCount,
        totalCurriculumModules: curriculum.length,
        totalPromotions: promotions.length,
        totalPackages: packages.length,
        totalStudentProjects: studentProjects.length,
        totalTestimonials: testimonials.length,
        totalFaqs: faqs.length,
        totalBlogPosts: blogPosts.length,
        courses,
        curriculum,
        packages,
        studentProjects,
        testimonials,
        mentors,
        faqs,
        trustMetrics,
        settings,
        blogPosts,
        promotions,
        rawCourses: [],
        rawCurriculum: [],
      };

      LRUCacheManager.set(CACHE_KEY, report, CACHE_TTL_MS);
      return report;
    } catch (error) {
      console.warn("[SanityClient] Lỗi truy vấn Sanity, fallback sang Sheets/Snapshot:", error);
      return SheetsClient.getLiveSyncReport(forceRefresh);
    }
  }
}

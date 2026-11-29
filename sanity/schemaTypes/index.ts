import { type SchemaTypeDefinition } from "sanity";
import { courseType } from "./course";
import { curriculumModuleType } from "./curriculumModule";
import { packagePricingType } from "./packagePricing";
import { studentProjectType } from "./studentProject";
import { mentorType } from "./mentor";
import { testimonialType } from "./testimonial";
import { faqType } from "./faq";
import { trustMetricType } from "./trustMetric";
import { settingsType } from "./settings";
import { blogPostType } from "./blogPost";
import { blogCategoryType } from "./blogCategory";
import { promotionType } from "./promotion";

/**
 * Sanity Schema Registry (12 Document Types, auto-UUID `_id` without manual ID inputs)
 */
export const schemaTypes: SchemaTypeDefinition[] = [
  blogPostType,
  blogCategoryType,
  courseType,
  curriculumModuleType,
  packagePricingType,
  studentProjectType,
  mentorType,
  testimonialType,
  faqType,
  trustMetricType,
  promotionType,
  settingsType,
];

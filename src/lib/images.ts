import type { GigType } from './types'

/**
 * Photo slots. Drop JPGs (≈1600px wide, WebP/JPG) into /public/images with these names.
 * Until a file exists, <Photo> renders a muted placeholder panel.
 */
export const IMG = {
  hero: '/images/hero.jpg',             // student in the city, phone in hand, natural light
  step1: '/images/step-verify.jpg',     // student holding ID / taking selfie
  step2: '/images/step-field.jpg',      // student talking to a shop owner
  step3: '/images/step-paid.jpg',       // phone showing mobile money / smiling student
  business: '/images/business.jpg',     // team / founder at work, for the "hire students" section
  auth: '/images/auth.jpg',             // campus scene, used beside sign-up / login
  fieldInterview: '/images/photos/field-interview.jpg', // researcher with notebook outdoors
  teamReview: '/images/photos/team-review.jpg',         // three people reviewing charts at a table
  phones: '/images/photos/phones.jpg',                  // group on their phones outdoors
  interview: '/images/photos/interview.jpg',            // one-to-one interview with clipboard
  workshop: '/images/photos/workshop.jpg',              // sticky notes on a board
  clipboard: '/images/photos/clipboard.jpg',            // filling a form on a clipboard
  charts: '/images/photos/charts.jpg',                  // group leaning over printed charts on a table
  teamTable: '/images/photos/team-table.jpg',           // team at a table with laptops, from above
  community: '/images/photos/community.jpg',            // woman reading a sheet, group behind
  streetChat: '/images/photos/street-chat.jpg',         // young people outdoors going over a sheet
} as const

export const GIG_COVERS: Record<GigType, string> = {
  onboarding: '/images/gig-onboarding.jpg', // salon / small shop front
  focus_group: '/images/gig-focus-group.jpg', // people around a table talking
  research: '/images/gig-research.jpg',     // market stalls, clipboard
  survey: '/images/gig-survey.jpg',         // person on phone filling a form
  app_testing: '/images/gig-survey.jpg',    // reuses the phone shot
  errand: '/images/gig-other.jpg',
  content: '/images/gig-content.jpg',       // phone filming
  interview: '/images/gig-focus-group.jpg', // people talking
  other: '/images/gig-other.jpg',
}

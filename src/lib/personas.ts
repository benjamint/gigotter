/**
 * People you can reach through Gigotter. Shown in the rolling carousel (src/components/People.tsx).
 * Photos: drop a JPG at /images/people/<slug>.jpg (portrait, about 900x1200). Until then the card
 * shows `fallback` if set, or a clean placeholder.
 * No counts or made-up stats here: these are kinds of people, not panel sizes.
 */
export interface Persona {
  slug: string
  role: string
  /** one short line on the card */
  line: string
  /** what this person can help a business with */
  askAbout: string[]
  /** research method slugs (src/lib/methods.ts) or field work */
  goodFor: { label: string; to: string }[]
  /** what we can screen for */
  screen: string[]
  /** gigs a member like this might do */
  earn: string[]
  fallback?: string
}

const ri = { label: 'Interviews', to: '/research/user-interviews' }
const ut = { label: 'Usability tests', to: '/research/usability-testing' }
const ct = { label: 'Concept tests', to: '/research/concept-prototype-testing' }
const sv = { label: 'Surveys', to: '/research/surveys' }
const dr = { label: 'Discovery research', to: '/research/discovery-research' }
const ad = { label: 'Ad and creative tests', to: '/research/creative-concept-testing' }
const pr = { label: 'Pricing research', to: '/research/pricing-conjoint' }
const fg = { label: 'Focus groups', to: '/validate' }
const fw = { label: 'Field work', to: '/business' }

export const PERSONAS: Persona[] = [
  { slug: 'student', role: 'University student', line: 'Young, online, on a budget.', fallback: '/images/hero.jpg',
    askAbout: ['Apps they use every day', 'Spending, data and airtime', 'Campus life and study'], goodFor: [fg, ut, sv],
    screen: ['School', 'Course', 'Year', 'Region'], earn: ['Focus groups', 'App tests', 'Campus sign-ups'] },
  { slug: 'trader', role: 'Market trader', line: 'Knows prices and customers.', fallback: '/images/gig-research.jpg',
    askAbout: ['Prices and stock', 'How customers pay', 'Supplier problems'], goodFor: [ri, dr, pr],
    screen: ['Market', 'Goods sold', 'Business size'], earn: ['Interviews', 'Price surveys'] },
  { slug: 'shop-owner', role: 'Shop owner', line: 'Runs a small business daily.', fallback: '/images/gig-onboarding.jpg',
    askAbout: ['Tools they pay for', 'MoMo and card payments', 'Getting new customers'], goodFor: [ri, ct, fw],
    screen: ['Type of shop', 'Area', 'Staff size'], earn: ['Interviews', 'Product trials'] },
  { slug: 'nurse', role: 'Nurse', line: 'Front line of health care.',
    askAbout: ['Hospital and clinic tools', 'Patient needs', 'Health products'], goodFor: [ri, ut, sv],
    screen: ['Hospital or clinic', 'Years working', 'Region'], earn: ['Interviews', 'Surveys'] },
  { slug: 'pharmacist', role: 'Pharmacist', line: 'Sees what people buy and why.',
    askAbout: ['Medicine prices', 'What customers ask for', 'Stock and suppliers'], goodFor: [ri, pr, fw],
    screen: ['Pharmacy type', 'Area'], earn: ['Interviews', 'Price checks'] },
  { slug: 'parent', role: 'Parent', line: 'Buys for the whole family.',
    askAbout: ['School fees and spending', 'Food and household brands', 'Kids and screens'], goodFor: [fg, sv, ad],
    screen: ['Number of children', 'Children’s ages', 'Income range'], earn: ['Focus groups', 'Surveys'] },
  { slug: 'farmer', role: 'Farmer', line: 'Grows what Ghana eats.',
    askAbout: ['Inputs and seeds', 'Weather and harvest', 'Selling to buyers'], goodFor: [ri, dr, sv],
    screen: ['Crop', 'Farm size', 'Region'], earn: ['Interviews', 'Field surveys'] },
  { slug: 'professional', role: 'Young professional', line: 'Office job, busy schedule.', fallback: '/images/business.jpg',
    askAbout: ['Banking and saving', 'Work tools', 'Lunch, rides and delivery'], goodFor: [ut, ct, pr],
    screen: ['Industry', 'Job title', 'Income range'], earn: ['App tests', 'Interviews'] },
  { slug: 'developer', role: 'Software developer', line: 'Builds and tests tech.',
    askAbout: ['Developer tools', 'APIs and payments', 'Hiring and learning'], goodFor: [ri, ut, ct],
    screen: ['Languages', 'Years of experience', 'Company size'], earn: ['Interviews', 'Product tests'] },
  { slug: 'teacher', role: 'Teacher', line: 'Shapes how kids learn.',
    askAbout: ['Classroom tools', 'Learning apps', 'School supplies'], goodFor: [ri, ut, sv],
    screen: ['School level', 'Subject', 'Public or private'], earn: ['Interviews', 'Surveys'] },
  { slug: 'driver', role: 'Ride-hailing driver', line: 'On the road all day.',
    askAbout: ['Driver apps', 'Fuel and costs', 'Payments and payouts'], goodFor: [ri, ut, pr],
    screen: ['Apps used', 'City', 'Hours per week'], earn: ['Interviews', 'App tests'] },
  { slug: 'momo-agent', role: 'Mobile money agent', line: 'Cash in, cash out, all day.',
    askAbout: ['MoMo fees', 'Fraud and trust', 'What customers need'], goodFor: [ri, dr, fw],
    screen: ['Network', 'Area', 'Years as agent'], earn: ['Interviews', 'Field visits'] },
  { slug: 'creator', role: 'Content creator', line: 'Lives on social media.', fallback: '/images/gig-content.jpg',
    askAbout: ['What gets attention', 'Brand deals', 'Apps and trends'], goodFor: [ad, fg, ct],
    screen: ['Platform', 'Niche', 'Audience size'], earn: ['Ad tests', 'Content gigs'] },
  { slug: 'app-user', role: 'Everyday app user', line: 'MoMo, music, rides, shopping.', fallback: '/images/gig-survey.jpg',
    askAbout: ['Why they pick one app', 'Sign-up and payment', 'What makes them quit'], goodFor: [ut, sv, pr],
    screen: ['Apps used', 'Phone type', 'Data use'], earn: ['App tests', 'Surveys'] },
  { slug: 'small-business', role: 'Small business owner', line: 'Wears every hat.',
    askAbout: ['Accounting and payments', 'Loans and cash flow', 'Marketing'], goodFor: [ri, ct, pr],
    screen: ['Industry', 'Revenue range', 'Staff size'], earn: ['Interviews', 'Product trials'] },
  { slug: 'banker', role: 'Banker', line: 'Knows money and risk.',
    askAbout: ['Banking products', 'Customer needs', 'Fintech'], goodFor: [ri, ct, sv],
    screen: ['Bank type', 'Role', 'Years working'], earn: ['Interviews', 'Surveys'] },
]

export const personaImg = (p: Persona) => `/images/people/${p.slug}.jpg`

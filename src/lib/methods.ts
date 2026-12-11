/**
 * Research methods shown on /research and /research/<slug>. One template renders them all (src/pages/Research.tsx).
 * Kept free of browser-only code: the search titles below are also used by the server (src/lib/seoDefaults.ts).
 * No made-up numbers here: timings and promises match what Gigotter already offers elsewhere on the site.
 */
import type { GigType } from './types'

export type MethodGroup = 'customer' | 'market'
export const METHOD_GROUPS: Record<MethodGroup, { label: string; blurb: string }> = {
  customer: { label: 'Customer research', blurb: 'Understand the people you build for: what they need, how they use your product and what they’ll pick.' },
  market: { label: 'Market research', blurb: 'Numbers you can plan with: demand, reactions to your creative and the price people will pay.' },
}

export interface Method {
  slug: string
  group: MethodGroup
  name: string
  /** short line for cards and the menu */
  card: string
  h1: string
  /** words in the h1 shown in the accent colour */
  h1em: string
  sub: string
  why: string
  types: [string, string][]
  when: string[]
  get: string[]
  workType: GigType
  seoTitle: string
  seoDescription: string
  keywords: string
}

export const METHODS: Method[] = [
  {
    slug: 'user-interviews', group: 'customer', name: 'User interviews', workType: 'interview',
    card: 'One-to-one conversations that show what people need, and why.',
    h1: 'Talk to the people who use what you build.', h1em: 'use what you build.',
    sub: 'One-to-one conversations with the right people in Ghana, in person, by phone or on video. Hear what they need in their own words.',
    why: 'Surveys tell you what. Interviews tell you why.',
    types: [['Discovery interviews', 'Learn how people do things today, before you decide what to build.'], ['Jobs to be done', 'Find the job your product is hired for, and what it competes with.'], ['Win and loss interviews', 'Ask buyers why they chose you, or didn’t.'], ['Feedback interviews', 'Walk people through an idea, a feature or a change and hear their reactions.']],
    when: ['Before you build, to check the problem is real', 'When numbers dip and you don’t know why', 'When you’re entering a new market or customer group'],
    get: ['Recordings and transcripts of every interview', 'The main themes, with quotes', 'Who you spoke to, and why they fit'],
    seoTitle: 'User interviews in Ghana: talk to real customers | Gigotter',
    seoDescription: 'One-to-one user interviews with the exact people you need in Ghana, in person, by phone or video. Recordings, transcripts, themes and quotes.',
    keywords: 'user interviews Ghana, customer interviews Accra, qualitative research Ghana, jobs to be done interviews, user research Ghana',
  },
  {
    slug: 'usability-testing', group: 'customer', name: 'Usability testing', workType: 'app_testing',
    card: 'Watch real people use your app or website and see where they get stuck.',
    h1: 'Usability testing, with the right users.', h1em: 'with the right users.',
    sub: 'Watch real people in Ghana use your app, website or USSD flow, say what they think out loud, and show you where they get stuck.',
    why: 'What people say and what people do are different. Watch them do it.',
    types: [['Moderated tests', 'We sit with each person, in person or on a call, and ask follow-up questions as they go.'], ['Task-based tests', 'People try set tasks, like “send money” or “book a delivery”, and we note what works.'], ['Mobile and low-data tests', 'Test on the phones and networks your users really have.'], ['In-person tests', 'For products used in shops, markets or offices, we test where they’re used.']],
    when: ['Before launch, to find problems while they’re cheap to fix', 'After a redesign, to check it’s actually easier', 'When people sign up but don’t come back'],
    get: ['Screen and session recordings', 'A list of problems, from most to least serious', 'Short clips to show your team'],
    seoTitle: 'Usability testing in Ghana: test your app with real users | Gigotter',
    seoDescription: 'Watch real people in Ghana use your app, website or USSD flow. Moderated and in-person usability tests with recordings and a clear list of fixes.',
    keywords: 'usability testing Ghana, user testing Accra, app testing Ghana, UX research Ghana, website testing Ghana, mobile app testing Africa',
  },
  {
    slug: 'concept-prototype-testing', group: 'customer', name: 'Concept & prototype testing', workType: 'app_testing',
    card: 'Test the idea or prototype before you spend on building it.',
    h1: 'Test the idea before you build it.', h1em: 'before you build it.',
    sub: 'Put your concept, prototype or message in front of the people you want to reach, while changes still cost an afternoon, not a month.',
    why: 'Building the wrong thing is the most expensive mistake. Find out early.',
    types: [['Prototype testing', 'People try a clickable prototype and tell you what they’d expect next.'], ['Concept comparisons', 'Show two or three ideas side by side and see which one wins, and why.'], ['Message testing', 'Check people understand what you offer, in the words you plan to use.'], ['Feature checks', 'Ask the right people whether a feature is worth building.']],
    when: ['Before your team starts building', 'When you have more ideas than time', 'Before a launch, to check the message lands'],
    get: ['Which concept people prefer, and why', 'Recordings and quotes', 'What to change before you build'],
    seoTitle: 'Concept & prototype testing in Ghana | Gigotter',
    seoDescription: 'Test concepts, prototypes and messages with the right people in Ghana before you build. See which idea wins, why, and what to change.',
    keywords: 'concept testing Ghana, prototype testing Accra, idea validation Ghana, message testing Ghana, startup validation Africa',
  },
  {
    slug: 'discovery-research', group: 'customer', name: 'Discovery research', workType: 'interview',
    card: 'Find the real problems worth solving, before you decide what to build.',
    h1: 'Find the problem worth solving.', h1em: 'worth solving.',
    sub: 'Spend time with the people you want to serve: how they live, work, buy and pay today. Start from what’s real, not from guesses.',
    why: 'Great products start with a problem people already feel.',
    types: [['In-context visits', 'We visit people at home, at work or in the market to see how things really happen.'], ['Diary studies', 'People record what they do over days or weeks, on their phone.'], ['Exploratory interviews', 'Open conversations to map needs, habits and workarounds.'], ['Ongoing check-ins', 'A regular set of conversations every week or month, so you keep learning.']],
    when: ['At the start of a new product or market', 'When you’re not sure which problem to solve first', 'When you want to keep learning, not just once'],
    get: ['A clear picture of needs, habits and pain points', 'Photos, videos and quotes from real people', 'The opportunities we’d go after first'],
    seoTitle: 'Discovery research in Ghana: find problems worth solving | Gigotter',
    seoDescription: 'In-context visits, diary studies and exploratory interviews across Ghana. Learn how people really live, work, buy and pay before you build.',
    keywords: 'discovery research Ghana, ethnographic research Ghana, diary study Ghana, customer discovery Accra, market discovery Africa',
  },
  {
    slug: 'surveys', group: 'market', name: 'Surveys', workType: 'survey',
    card: 'Answers from many people, in person, by phone or online.',
    h1: 'Survey answers you can trust.', h1em: 'you can trust.',
    sub: 'Ask the right people in Ghana, in person, by phone or online. Every answer is checked, and you get one clean spreadsheet.',
    why: 'A survey is only as good as the people who answer it.',
    types: [['Online surveys', 'Sent to the people you want to reach, on their phones.'], ['Face-to-face surveys', 'Our people ask the questions in markets, shops, homes and campuses.'], ['Phone surveys', 'For people who don’t do forms, or live far away.'], ['Demand checks', 'Quick questions to see how many people would want what you’re planning.']],
    when: ['When you need numbers, not just opinions', 'To size demand before you launch', 'To compare groups, cities or regions'],
    get: ['One clean spreadsheet of checked answers', 'Who answered, by age, place and more', 'Photos and locations for face-to-face surveys'],
    seoTitle: 'Surveys & data collection in Ghana | Gigotter',
    seoDescription: 'Online, face-to-face and phone surveys with the right people across Ghana. Checked answers, one clean spreadsheet, photos and locations where needed.',
    keywords: 'survey company Ghana, data collection Ghana, market survey Accra, face to face survey Ghana, phone survey Ghana, online survey Ghana',
  },
  {
    slug: 'creative-concept-testing', group: 'market', name: 'Creative & concept testing', workType: 'research',
    card: 'Test ads, packaging and campaigns before you spend on them.',
    h1: 'Test the creative before you spend on it.', h1em: 'before you spend on it.',
    sub: 'Show your ads, packaging, names and campaigns to the people you want to reach, and learn what stands out before the money goes out.',
    why: 'Don’t let your ad budget be the test.',
    types: [['Ad and video testing', 'See what people notice, remember and feel about your ad.'], ['Packaging and naming', 'Check which pack, name or logo people pick off the shelf.'], ['Taglines and claims', 'Make sure people understand and believe what you say.'], ['Campaign checks', 'Test the full idea with the audience before launch.']],
    when: ['Before a big campaign or launch', 'When the team can’t agree on the creative', 'When entering a new city or audience'],
    get: ['Which version wins, and why', 'What people noticed, liked and didn’t understand', 'Quotes and reactions you can share'],
    seoTitle: 'Ad, creative & packaging testing in Ghana | Gigotter',
    seoDescription: 'Test ads, packaging, names and campaigns with the right people in Ghana before you spend. See which version wins and why.',
    keywords: 'ad testing Ghana, creative testing Accra, packaging research Ghana, brand research Ghana, campaign pre-test Ghana',
  },
  {
    slug: 'pricing-conjoint', group: 'market', name: 'Pricing & conjoint', workType: 'survey',
    card: 'Find the price people will pay, and the features that matter most.',
    h1: 'Find the price the market will pay.', h1em: 'the market will pay.',
    sub: 'Learn what people in Ghana will pay and which features they’d trade for a lower price, before you set a number, raise a price or launch a new plan.',
    why: 'Guess the price wrong and you leave money behind, or customers.',
    types: [['Price range checks', 'Find the price people see as too cheap, fair and too expensive (Van Westendorp).'], ['Price points', 'See how many would buy at each price, to find the best one (Gabor-Granger).'], ['Conjoint and trade-offs', 'Learn which features matter most by asking people to choose between bundles.'], ['Plans and bundles', 'Check how to split features and prices across plans.']],
    when: ['Before you launch or change a price', 'When planning plans, bundles or mobile money pricing', 'When you’re not sure which features people value'],
    get: ['The price range people accept', 'The price that brings in the most', 'Which features matter most, by group'],
    seoTitle: 'Pricing research & conjoint analysis in Ghana | Gigotter',
    seoDescription: 'Find the price people in Ghana will pay. Van Westendorp, Gabor-Granger and conjoint studies with the right audience, before you set or change a price.',
    keywords: 'pricing research Ghana, conjoint analysis Ghana, willingness to pay Ghana, Van Westendorp Ghana, price testing Africa',
  },
]

export const methodBySlug = (slug: string) => METHODS.find((m) => m.slug === slug) ?? null

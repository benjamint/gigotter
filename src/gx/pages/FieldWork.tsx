import { PeopleStrip } from '../../components/People'
import { useState } from 'react'
import { Link } from 'react-router'
import type { BriefPreset } from '../../components/BriefForm'
import type { GigType } from '../../lib/types'
import BriefSection from '../Brief'
import { Arrow, Count, FaqSection, IconRows, Tiers, toBrief } from '../kit'

const BRIEF_TICKS = ['A plan, and what counts as finished work', "A price per job and a total that won't go up", 'A timeline we stick to']
const BRIEF_TEXT = "Share what you have. We'll call or WhatsApp you within 1 working day with a plan and a price. Nothing is final until you say go."

/** Field work (was /business): sign-ups, surveys and shop visits. */
export default function FieldWork() {
  const [preset, setPreset] = useState<BriefPreset>()
  const plan = (work_type?: GigType, pkg?: string) => { setPreset((p) => ({ work_type, package: pkg, n: (p?.n ?? 0) + 1 })); toBrief() }
  return (
    <div>
      <section className="phc"><div className="wrap"><div className="eb">Field work</div><h1>Work done on the ground. <em>Pay only for results.</em></h1><p className="lede">Our checked people sign up your customers, run your surveys and visit shops and markets. You get a photo and location for each job, and only pay for work that passes our check.</p><div className="acts"><button type="button" className="xb solid" onClick={toBrief}>Tell us what you need<Arrow /></button><Link to="/pricing" className="xb ghost">See pricing</Link></div></div>
        <div className="ibw rv"><PeopleStrip label="People you can reach. Tap a person to see what you could ask them." /></div></section>

      <section className="sec tight"><div className="wrap"><div className="live rv"><span className="tag">Price check · Example</span><div className="lbar"><div><span>Pharmacies visited</span><b>41 of 50</b></div><i style={{ '--w': '82%' } as React.CSSProperties} /></div><div className="lnum"><strong><Count v="38" /></strong><span>approved, with a photo and location each</span></div></div></div></section>

      <section className="sec"><div className="wrap">
        <div className="head rv"><div><div className="eb">What we do</div><h2>What do you<br />need done?</h2></div><p>Pick one or mix them. We plan each job around what you need. Testing a new idea or product instead? <Link to="/validate" className="lnk">See idea validation</Link>.</p></div>
        <div className="grid2">
          <div className="box rv" style={{ padding: '32px' }}><span className="tag">Get customers</span><h3 style={{ fontSize: '30px' }}>Get customers signed up, in person.</h3><p>We visit shops and people, show them your product and sign them up. You get their name, number, a photo and the location for every visit.</p>
            <div className="result" style={{ margin: '8px 0', padding: '20px' }}><small><span>Visit · salon onboarding</span><span>Example</span></small>
              <table className="tbl" style={{ marginTop: '10px' }}><tbody><tr><td>GPS pin</td><td>±8 m</td></tr><tr><td>Salon</td><td>Adwoa's Beauty Place</td></tr><tr><td>Owner</td><td>Adwoa M.</td></tr><tr><td style={{ border: 0 }}>Phone</td><td style={{ border: 0 }}>020 ••• 1188</td></tr></tbody></table></div>
            <button type="button" className="xb solid" onClick={() => plan('onboarding')}>Get customers</button></div>
          <div className="box rv" style={{ padding: '32px' }}><span className="tag">Surveys and price checks</span><h3 style={{ fontSize: '30px' }}>Surveys and price checks.</h3><p>In person, by phone or online. All answers come back in one spreadsheet, with photos and locations.</p>
            <div className="result" style={{ margin: '8px 0', padding: '20px' }}><small><span>Price check · results</span><span>Example</span></small>
              <table className="tbl" style={{ marginTop: '10px' }}><tbody><tr><th>Pharmacy</th><th>Area</th><th>Price</th></tr><tr><td>Ernest Chemists</td><td>Osu</td><td>₵12.00</td></tr><tr><td>Bedita Pharmacy</td><td>Osu</td><td>₵10.50</td></tr><tr><td>Medi-Life</td><td>Labone</td><td>₵11.00</td></tr><tr><td style={{ border: 0 }}>Top-Up Chemist</td><td style={{ border: 0 }}>Cantonments</td><td style={{ border: 0 }}>₵13.20</td></tr></tbody></table></div>
            <button type="button" className="xb solid" onClick={() => plan('research')}>Plan a survey</button></div>
        </div>
      </div></section>

      <section className="sec tight"><div className="wrap">
        <div className="head rv"><div><div className="eb">Quality</div><h2>We check every job<br />before you pay.</h2></div><p>Work done in person is only useful if it's real. So we check all of it.</p></div>
        <div className="work rv"><IconRows rows={[['id', 'Checked people', "We check everyone's ID and selfie before they can work. Students, and other adults when you need them."], ['cam', 'Proof with every job', 'Photos, locations, contact details or answers. We block repeats.'], ['target', 'The right people', 'Choose by age, gender, job or your own questions. You pick who takes part.'], ['sheet', 'Results you can use', 'Everything in one spreadsheet, ready for your team.']]} /></div>
      </div></section>

      <section className="sec dark"><div className="wrap">
        <div className="head rv"><div><div className="eb">How it works</div><h2>How it works,<br /><em>in four steps.</em></h2></div></div>
        <div className="steps4">
          <div className="step rv"><b>1</b><div><h3>Tell us what you need</h3><p>Who you want to reach, what you need, where and by when.</p></div></div>
          <div className="step rv"><b>2</b><div><h3>Get a plan and price</h3><p>Within 1 working day, including what counts as finished work.</p></div></div>
          <div className="step rv"><b>3</b><div><h3>Our people do the work</h3><p>We post the job, pick the people and collect proof as work comes in.</p></div></div>
          <div className="step rv"><b>4</b><div><h3>Pay for approved work</h3><p>We check every job. You get one clean spreadsheet.</p></div></div>
        </div>
      </div></section>

      <section className="sec" id="pricing"><Tiers onQuote={(pkg) => plan(undefined, pkg)} /></section>
      <FaqSection k="business" title={<>Questions from<br />businesses.</>} tight reply />
      <BriefSection tight title="Tell us what you need." text={BRIEF_TEXT} ticks={BRIEF_TICKS} preset={preset} />
    </div>
  )
}

/** Pricing: the three ways to work with us, then a quote form. */
export function Pricing() {
  const [preset, setPreset] = useState<BriefPreset>()
  return (
    <div>
      <section className="ph" style={{ paddingBottom: 0 }}><div className="wrap" style={{ gridTemplateColumns: 'minmax(0,1fr)' }}>
        <div><div className="eb">Pricing</div><h1>Pay per finished job. <em>Priced for your project.</em></h1>
          <p className="lede">You get a price per job and a total that won't go up. You never pay for work that fails our check.</p></div></div></section>
      <section className="sec"><Tiers bare onQuote={(pkg) => { setPreset((p) => ({ package: pkg, n: (p?.n ?? 0) + 1 })); toBrief() }} /></section>
      <BriefSection tight title="Get a quote." text={BRIEF_TEXT} ticks={BRIEF_TICKS} preset={preset} />
    </div>
  )
}

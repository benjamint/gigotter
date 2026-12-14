import { AnimatePresence, motion } from 'framer-motion'
import { Navigate, Route, Routes, useLocation } from 'react-router'
import Layout from './components/Layout'
import Admin from './pages/admin/Admin'
import GigResponses from './pages/admin/GigResponses'
import AuthPage from './pages/Auth'
import ResetPassword from './pages/ResetPassword'
import FieldWork, { Pricing } from './gx/pages/FieldWork'
import Validate from './gx/pages/Validate'
import Research, { ResearchMethod } from './gx/pages/Research'
import Community from './gx/pages/Community'
import CaseStudies, { CaseStudyPage } from './gx/pages/CaseStudies'
import GigDetail from './gx/pages/GigDetail'
import Gigs from './gx/pages/Gigs'
import Home from './gx/pages/Home'
import Scan from './pages/Scan'
import Me from './pages/Me'
import Rewards from './pages/Rewards'
import MyGig from './pages/MyGig'
import Verify from './pages/Verify'
import AdminInvite from './pages/AdminInvite'
import { Privacy, Terms } from './pages/Legal'
import { Empty } from './components/ui'
import { Link } from 'react-router'
import { useTrackViews } from './lib/track'

const Page = ({ children }: { children: React.ReactNode }) => (
  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>{children}</motion.div>
)

/** Old /business links keep their #brief / #pricing anchor. */
function ToFieldWork() {
  const { hash, search } = useLocation()
  return <Navigate replace to={`/field-work${search}${hash}`} />
}

export default function App() {
  const loc = useLocation()
  useTrackViews()
  return (
    <AnimatePresence mode="wait">
      <Routes location={loc} key={loc.pathname}>
        <Route path="s/:code" element={<Scan />} />
        <Route element={<Layout />}>
          <Route index element={<Page><Home /></Page>} />
          <Route path="earn" element={<Page><Home /></Page>} />
          <Route path="gigs" element={<Page><Gigs /></Page>} />
          <Route path="gigs/:id" element={<Page><GigDetail /></Page>} />
          <Route path="signup" element={<Page><AuthPage mode="signup" /></Page>} />
          <Route path="login" element={<Page><AuthPage mode="login" /></Page>} />
          <Route path="reset-password" element={<Page><ResetPassword /></Page>} />
          <Route path="verify" element={<Page><Verify /></Page>} />
          <Route path="me" element={<Page><Me /></Page>} />
          <Route path="rewards" element={<Page><Rewards /></Page>} />
          <Route path="me/gig/:claimId" element={<Page><MyGig /></Page>} />
          <Route path="brief" element={<Navigate replace to="/field-work#brief" />} />
          <Route path="business" element={<ToFieldWork />} />
          <Route path="field-work" element={<Page><FieldWork /></Page>} />
          <Route path="pricing" element={<Page><Pricing /></Page>} />
          <Route path="validate" element={<Page><Validate /></Page>} />
          <Route path="research" element={<Page><Research /></Page>} />
          <Route path="research/:slug" element={<Page><ResearchMethod /></Page>} />
          <Route path="community" element={<Page><Community /></Page>} />
          <Route path="case-studies" element={<Page><CaseStudies /></Page>} />
          <Route path="case-studies/:slug" element={<Page><CaseStudyPage /></Page>} />
          <Route path="admin" element={<Page><Admin /></Page>} />
          <Route path="admin-invite" element={<Page><AdminInvite /></Page>} />
          <Route path="admin/gigs/:id" element={<Page><GigResponses /></Page>} />
          <Route path="privacy" element={<Page><Privacy /></Page>} />
          <Route path="terms" element={<Page><Terms /></Page>} />
          <Route path="*" element={<div className="mx-auto max-w-lg px-4 py-24"><Empty title="Page not found" body="The page you’re looking for doesn’t exist or has moved." action={<Link to="/" className="btn-primary">Go home</Link>} /></div>} />
        </Route>
      </Routes>
    </AnimatePresence>
  )
}

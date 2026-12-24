import { useEffect, lazy, Suspense, useState } from 'react';
import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import ScrollToTop from './components/ScrollToTop';
import TabStacksSync from '@/components/TabStacksSync';
import SkipToContent from '@/components/SkipToContent';
import { KeepsakeProvider, useKeepsake } from '@/lib/keepsakeStore';
import { isNativeApp } from '@/lib/nativeApp';
import { isAndroidAccessOnly } from '@/lib/purchasePolicy';
import PullToRefresh from '@/components/native/PullToRefresh';
import { setQuietHoursPrefs } from '@/lib/quietHours';
import { useInAppNotifications } from '@/hooks/useInAppNotifications';
import { useDigestSnapshotSync } from '@/hooks/useDigestSnapshotSync';
import { useButtonTitles } from '@/hooks/useButtonTitles';
import { useNotificationPermissionTracking } from '@/hooks/useNotificationPermissionTracking';
import { useDailyEncouragement } from '@/hooks/useDailyEncouragement';
import { useThemeApplier } from '@/hooks/useThemeApplier';
import { useAccessibilityApplier } from '@/hooks/useAccessibilityApplier';
const Login = lazy(() => import('@/pages/Login'));
const Register = lazy(() => import('@/pages/Register'));
const Welcome = lazy(() => import('@/pages/Welcome'));
const Features = lazy(() => import('@/pages/Features'));
const DeleteAccountRequest = lazy(() => import('@/pages/DeleteAccountRequest'));
const Join = lazy(() => import('@/pages/Join'));
const ForgotPassword = lazy(() => import('@/pages/ForgotPassword'));
const ResetPassword = lazy(() => import('@/pages/ResetPassword'));
const Mfa = lazy(() => import('@/pages/Mfa'));
const ChangePassword = lazy(() => import('@/pages/ChangePassword'));
const Onboarding = lazy(() => import('@/pages/Onboarding'));
const Home = lazy(() => import('@/pages/Home'));
const ActDetail = lazy(() => import('@/pages/ActDetail'));
const PartnerProfile = lazy(() => import('@/pages/PartnerProfile'));
const Events = lazy(() => import('@/pages/Events'));
const Recommendations = lazy(() => import('@/pages/Recommendations'));
const AddAct = lazy(() => import('@/pages/AddAct'));
const SpecialDates = lazy(() => import('@/pages/SpecialDates'));
const Settings = lazy(() => import('@/pages/Settings'));
const GiftTracker = lazy(() => import('@/pages/GiftTracker'));
const HolidayBudget = lazy(() => import('@/pages/HolidayBudget'));
const Milestones = lazy(() => import('@/pages/Milestones'));
const PersonalNotes = lazy(() => import('@/pages/PersonalNotes'));
const RelationshipGoals = lazy(() => import('@/pages/RelationshipGoals'));
const RelationshipNotes = lazy(() => import('@/pages/RelationshipNotes'));
const RelationshipCheckIn = lazy(() => import('@/pages/RelationshipCheckIn'));
const MessageWriter = lazy(() => import('@/pages/MessageWriter'));
const VacationPlanner = lazy(() => import('@/pages/VacationPlanner'));
const People = lazy(() => import('@/pages/People'));
const Groups = lazy(() => import('@/pages/Groups'));
const GroupDetail = lazy(() => import('@/pages/GroupDetail'));
const Pets = lazy(() => import('@/pages/Pets'));
const MyProfile = lazy(() => import('@/pages/MyProfile'));
const AccountSettings = lazy(() => import('@/pages/AccountSettings'));
const ProgressHub = lazy(() => import('@/pages/ProgressHub'));
const IconPreview = lazy(() => import('@/pages/IconPreview'));
const ScheduleCalendar = lazy(() => import('@/pages/ScheduleCalendar'));
const FindIt = lazy(() => import('@/pages/FindIt'));
const FindItHub = lazy(() => import('@/pages/FindItHub'));
const Chat = lazy(() => import('@/pages/Chat'));
const Prayer = lazy(() => import('@/pages/Prayer'));
const ThankYou = lazy(() => import('@/pages/ThankYou'));
const Analytics = lazy(() => import('@/pages/Analytics'));
const ReferralReport = lazy(() => import('@/pages/ReferralReport'));
const GrowthDashboard = lazy(() => import('@/pages/GrowthDashboard'));
const WhoPaid = lazy(() => import('@/pages/WhoPaid'));
const Members = lazy(() => import('@/pages/Members'));
const IapProbe = lazy(() => import('@/pages/IapProbe'));
const FutureUpgrades = lazy(() => import('@/pages/FutureUpgrades'));
const Reviews = lazy(() => import('@/pages/Reviews'));
const AboutUsPage = lazy(() => import('@/pages/AboutUs'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const Terms = lazy(() => import('@/pages/Terms'));
const Search = lazy(() => import('@/pages/Search'));
const OAuthConsent = lazy(() => import('@/pages/OAuthConsent'));
const UserGuide = lazy(() => import('@/pages/UserGuide'));
const LittleStepsGuide = lazy(() => import('@/pages/LittleStepsGuide'));
const StoriesLibrary = lazy(() => import('@/pages/StoriesLibrary'));
const ScriptureLibrary = lazy(() => import('@/pages/ScriptureLibrary'));
const JokesLibrary = lazy(() => import('@/pages/JokesLibrary'));
const SuggestImprovement = lazy(() => import('@/pages/SuggestImprovement'));
const SavedItems = lazy(() => import('@/pages/SavedItems'));
const AppreciationCalendar = lazy(() => import('@/pages/AppreciationCalendar'));
const EchoWords = lazy(() => import('@/pages/EchoWords'));
const EchoProfile = lazy(() => import('@/pages/EchoProfile'));
const UghMode = lazy(() => import('@/pages/UghMode'));
const CardBuilder = lazy(() => import('@/pages/CardBuilder'));
const Cards = lazy(() => import('@/pages/Cards'));
const Meals = lazy(() => import('@/pages/Meals'));
const MealDetail = lazy(() => import('@/pages/MealDetail'));
const MealDashboard = lazy(() => import('@/pages/MealDashboard'));
const MealInvite = lazy(() => import('@/pages/MealInvite'));
const TripInvite = lazy(() => import('@/pages/TripInvite'));
const TripIdeaReview = lazy(() => import('@/pages/TripIdeaReview'));
const Occasions = lazy(() => import('@/pages/Occasions'));
const MemoryMoments = lazy(() => import('@/pages/MemoryMoments'));
const MemorySummary = lazy(() => import('@/pages/MemorySummary'));
const Garden = lazy(() => import('@/pages/Garden'));
const Remembering = lazy(() => import('@/pages/Remembering'));
const AdminInsights = lazy(() => import('@/pages/AdminInsights'));
const Paywall = lazy(() => import('@/pages/Paywall'));
const TrialDashboard = lazy(() => import('@/pages/TrialDashboard'));
const FamilyPlan = lazy(() => import('@/pages/FamilyPlan'));
const OnboardingPreview = lazy(() => import('@/pages/Onboarding'));

// Add legal + return-route public imports above (kept out of the auth gate so
// they load for buyers returning from Wix checkout and for prospective users).
import { I18nProvider } from '@/lib/i18n/I18nContext';
import { base44 } from '@/api/base44Client';
import BrandGradients from '@/components/BrandGradients';
import RouteErrorBoundary from '@/components/RouteErrorBoundary';
import StartupFallback from '@/components/StartupFallback';
import StartupRecovery from '@/components/StartupRecovery';
import { withTimeout } from '@/lib/startupTimeout';
import AccessGate from '@/components/AccessGate';
import BottomNav from '@/components/BottomNav';
import { AppHealthProvider } from '@/lib/AppHealthContext';
import AppHealthGate from '@/components/ops/AppHealthGate';
import StatusBanner from '@/components/ops/StatusBanner';
import FeatureGate from '@/components/ops/FeatureGate';
import NoUghGate from '@/components/echowords/NoUghGate';
import PrivacyShieldGate from '@/components/privacy/PrivacyShieldGate';

// The entry gate is the one call every signed-in member waits on before the app
// appears, so it gets its own ceiling (and one retry below).
const ACCESS_CHECK_TIMEOUT_MS = 12000;

// Runs the FinBump hooks + onboarding gate around the protected app routes
// (rendered as a layout via <Outlet />).
const FinBumpGate = () => {
  const { user } = useAuth();
  const { isLoaded, onboarded, acts, events, milestones, giftIdeas, people, pets, profile, settings, memoryRefreshes, personalNotes, myPreferences, adminInsights, refresh, setNotificationFeed, setDailyEncouragementContent, dailyEncouragementContent } = useKeepsake();
  const [accessChecked, setAccessChecked] = useState(false);
  const [hasAccess, setHasAccess] = useState(false);
  // A failed or unanswered access check is not "no plan": it is its own state,
  // so a paying member is never dropped onto the plan gate by a network blip.
  const [accessFailed, setAccessFailed] = useState(false);
  const [accessAttempt, setAccessAttempt] = useState(0);
  useDailyEncouragement({ enabled: settings.dailyEncouragement, faithTradition: settings.faithTradition, faithTraditionOther: settings.faithTraditionOther, scriptureSubject: settings.scriptureSubject, encouragementStory: settings.encouragementStory, encouragementMessage: settings.encouragementMessage, encouragementScripture: settings.encouragementScripture, encouragementJoke: settings.encouragementJoke, storyCategories: settings.storyCategories, jokeCategories: settings.jokeCategories, setContent: setDailyEncouragementContent });
  useInAppNotifications({ acts, events, milestones, giftIdeas, people, pets, profile, settings, dailyEncouragementContent, memoryRefreshes, personalNotes, myPreferences, adminInsights, setNotificationFeed });
  useDigestSnapshotSync();
  useButtonTitles();
  useNotificationPermissionTracking();
  useThemeApplier(settings.theme, settings.colorMode);
  useAccessibilityApplier();
  // Store app only: makes the app's own chrome (tab bar, back button, icon
  // buttons) non-selectable. The website never gets this class.
  useEffect(() => {
    document.documentElement.classList.toggle('ks-native', isNativeApp());
  }, []);
  // Quiet hours: handed to the reminder hooks (which fire browser notifications)
  // through a module cache, so the window is known before their first effect.
  setQuietHoursPrefs(myPreferences);
  // The access check has a ceiling and one retry: a request that never answered
  // used to leave the app on its loading skeleton for good, which is exactly
  // what a member (or a reviewer) sees as "the app does not open". A real
  // failure now says so and offers another attempt.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    setAccessChecked(false);
    setAccessFailed(false);
    if (user.role === 'admin') { setHasAccess(true); setAccessChecked(true); return; }
    const ask = (attempt) => {
      withTimeout(base44.functions.invoke('check-access', {}), ACCESS_CHECK_TIMEOUT_MS, 'Access check')
        .then(res => {
          if (cancelled) return;
          setHasAccess(res?.data?.hasAccess ?? false);
          setAccessChecked(true);
        })
        .catch(() => {
          if (cancelled) return;
          if (attempt < 1) { ask(attempt + 1); return; }
          setAccessFailed(true);
          setAccessChecked(true);
        });
    };
    ask(0);
    return () => { cancelled = true; };
  }, [user, accessAttempt]);
  const location = useLocation();
  const navigate = useNavigate();
  // After the 7-day free trial ends (or a monthly pass lapses), the user's
  // plan reverts to "free" with a past passExpiresAt. Show the paywall once
  // per expiry until they subscribe or dismiss — never for admins, lifetime
  // holders, or active paid subscribers.
  useEffect(() => {
    if (isAndroidAccessOnly()) return;
    if (!user || user.role === 'admin') return;
    const pe = user.passExpiresAt;
    if (!pe || user.lifetimeTier) return;
    if (user.plan && user.plan !== 'free') return;
    if (new Date(pe).getTime() >= Date.now()) return;
    try {
      if (window.localStorage.getItem(`ks_paywall_dismissed_${pe}`)) return;
    } catch {}
    navigate('/paywall');
  }, [user]);
  if (!accessChecked) return <StartupFallback />;
  if (accessFailed) {
    return (
      <StartupRecovery
        title="FinBump couldn't check your account"
        message="We couldn't reach the server to confirm your plan. Your account and data are safe — try again in a moment."
        onRetry={() => setAccessAttempt((n) => n + 1)}
      />
    );
  }
  if (!hasAccess) {
    // Before access, the plans screen stays reachable so a new member can start
    // the trial or pay. Every other route shows the sign-up gate.
    if (location.pathname === '/paywall') {
      return (
        <Suspense fallback={<StartupFallback />}>
          <Paywall />
        </Suspense>
      );
    }
    return <AccessGate />;
  }
  if (!isLoaded) return <StartupFallback />;
  if (!onboarded) return <Suspense fallback={<StartupFallback />}><Onboarding /></Suspense>;
  return (
    <>
      <PrivacyShieldGate />
      <StatusBanner />
      {/* Screens change instantly, with no animation or transition of their
          own: the store review reads app-drawn motion as a screen animation,
          so the app lets the platform paint the next screen and nothing else. */}
      <RouteErrorBoundary>
        <main
          id="main-content"
          className={`min-h-[60vh]${isNativeApp() ? ' ks-safe-x' : ''}`}
        >
          <Suspense fallback={<StartupFallback />}>
            {/* Store app only: a pull at the top of a screen re-reads the data
                every screen shares. On the website it renders the page
                untouched. */}
            <PullToRefresh onRefresh={refresh}>
              <Outlet />
            </PullToRefresh>
          </Suspense>
        </main>
      </RouteErrorBoundary>
      <BottomNav />
    </>
  );
};

const PublicSuspense = () => (
  <Suspense fallback={<StartupFallback />}>
    <Outlet />
  </Suspense>
);

const AuthenticatedApp = () => {
  const { user, isLoadingAuth, isLoadingPublicSettings, authError } = useAuth();

  // The same guarded screen the rest of startup uses, so a stalled settings
  // request ends with a way forward rather than a spinner that never stops.
  if (isLoadingPublicSettings || isLoadingAuth) {
    return <StartupFallback />;
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      const returnTo = window.location.pathname + window.location.search;
      // The app's root is the front door for people without an account: they see
      // the public landing page rather than a login wall. Every other deep link
      // still goes to login and comes back to where it was sent.
      // These are <Navigate> rather than a window.location assignment so the
      // redirect stays inside the router: the shell, the theme and the fonts are
      // already loaded, so the visitor lands on the page instead of watching a
      // full reload flash white.
      if (!returnTo || returnTo === '/') {
        return <Navigate to="/welcome" replace />;
      }
      // Send unauthenticated visitors to the in-app login (which offers Google + Apple).
      return (
        <Navigate
          to={returnTo !== '/login' ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login'}
          replace
        />
      );
    }
    // Any other startup failure (for example the API being unreachable from
    // inside the native WebView) used to fall through and leave the screen
    // waiting with no explanation. Say what failed, so a test build shows its
    // own cause instead of only pulsing.
    return (
      <StartupRecovery
        title="FinBump couldn't start"
        message={authError.message || 'The app could not reach its server.'}
      />
    );
  }

  // Signed out, with no error to explain it: a visitor who opened a protected
  // screen — an invitation link, a bookmark, a shared URL — used to fall into
  // the app shell and wait on the access check, which only ever runs for a
  // signed-in member. It never resolved, so the loading skeleton stayed on
  // screen forever and the sign-in and account-creation pages were never
  // reached. Send them to the public front door (or to login, for a deep link)
  // instead, so every entry point always resolves.
  if (!user) {
    const returnTo = window.location.pathname + window.location.search;
    // The query string is kept: an invitation link can arrive at the root with
    // its seat code attached, and dropping it would lose the invitation.
    if (!returnTo || returnTo === '/') {
      return <Navigate to={`/welcome${window.location.search}`} replace />;
    }
    return (
      <Navigate
        to={returnTo !== '/login' ? `/login?returnTo=${encodeURIComponent(returnTo)}` : '/login'}
        replace
      />
    );
  }

  return (
    <AppHealthProvider>
      <AppHealthGate>
        <KeepsakeProvider>
          <FinBumpGate />
        </KeepsakeProvider>
      </AppHealthGate>
    </AppHealthProvider>
  );
};


// Keeps the `.dark` class on <html> in sync with the device's system color-scheme
// so Dark Mode renders correctly inside iOS WebViews (which ignore CSS-media-query
// dark-mode in some configs but reflect prefers-color-scheme to matchMedia). An
// explicit choice from Settings → Appearance is left alone: useThemeApplier owns
// the class from then on and marks the choice on <html> for this to read.
function ThemeSync() {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      // A choice the member made in Settings → Appearance always wins; the
      // system setting is only followed while they have not made one.
      const choice = document.documentElement.dataset.colorMode;
      if (choice === 'light' || choice === 'dark') return;
      document.documentElement.classList.toggle('dark', mq.matches);
    };
    apply();
    const handler = () => apply();
    mq.addEventListener?.('change', handler);
    return () => mq.removeEventListener?.('change', handler);
  }, []);
  return null;
}

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <ThemeSync />
        <BrandGradients />
        <I18nProvider>
        <Router>
          <SkipToContent />
          <ScrollToTop />
          <TabStacksSync />
          <Routes>
            {/* Public auth screens — reachable without an account, so social
                sign-in (Google + Apple) is available in-app. */}
            <Route element={<PublicSuspense />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              {/* Second step at sign-in (two-factor) and its settings — public,
                  because it finishes a sign-in and asks for credentials itself. */}
              <Route path="/mfa" element={<Mfa />} />
              {/* Public landing page for prospective customers: what FinBump is,
                  what it costs, and the way in. */}
              <Route path="/welcome" element={<Welcome />} />
              {/* Public features page — every feature explained, so it can be
                  linked from the landing page and from outside the app. */}
              <Route path="/features" element={<Features />} />
              {/* Public legal + return pages — reachable without an account so
                  prospective users can read them and Wix-checkout buyers can land
                  after payment without bouncing to login. */}
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<Terms />} />
              {/* Public data-deletion request page — linked from store listings
                  and the privacy policy, so it must work without an account. */}
              <Route path="/delete-account" element={<DeleteAccountRequest />} />
              {/* Public invitation landing: a family seat arrives in the link and
                  is claimed after sign-in, so the invited person never types it. */}
              <Route path="/join" element={<Join />} />
              <Route path="/ThankYou" element={<ThankYou />} />
              <Route path="/oauth/consent" element={<OAuthConsent />} />
              {/* Public meal invite page — invitees answer by personal token
                  link and may not have an account at all. */}
              <Route path="/meal-invite" element={<MealInvite />} />
              <Route path="/trip-invite" element={<TripInvite />} />
            </Route>

            {/* Everything else is gated by AuthenticatedApp + FinBumpGate. */}
            <Route element={<AuthenticatedApp />}>
              <Route path="/" element={<Home />} />
              <Route path="/acts" element={<ActDetail />} />
              <Route path="/acts/:actId" element={<ActDetail />} />
              <Route path="/profile" element={<PartnerProfile />} />
              <Route path="/events" element={<Navigate to="/calendar" replace />} />
              <Route path="/ideas" element={<FeatureGate feature="aiGiftFinder" premium><Recommendations /></FeatureGate>} />
              <Route path="/add-act" element={<AddAct />} />
              <Route path="/special-dates" element={<Navigate to="/calendar" replace />} />
              {/* History and Timeline now live inside the Progress & History
                  section — old links land on the matching tab. */}
              <Route path="/history" element={<Navigate to="/progress?tab=history" replace />} />
              <Route path="/timeline" element={<Navigate to="/progress?tab=timeline" replace />} />
              <Route path="/memory" element={<MemoryMoments />} />
              <Route path="/memory-summary" element={<FeatureGate feature="memorySummary" premium><MemorySummary /></FeatureGate>} />
              {/* The care garden: a living view of what acts and moments have grown. */}
              <Route path="/garden" element={<Garden />} />
              <Route path="/remembering" element={<FeatureGate feature="remembrance" premium><Remembering /></FeatureGate>} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/change-password" element={<ChangePassword />} />
              <Route path="/gift-tracker" element={<FeatureGate feature="giftTracker" premium><GiftTracker /></FeatureGate>} />
              {/* The holiday budget: who is in it, what is set aside for each
                  person, and the gift lines that add up to the expected spend.
                  Open to every member, whatever their tradition. */}
              <Route path="/holiday-budget" element={<FeatureGate feature="giftTracker" premium><HolidayBudget /></FeatureGate>} />
              {/* Links from before the budget was renamed. */}
              <Route path="/christmas-budget" element={<Navigate to="/holiday-budget" replace />} />
              <Route path="/gift-ideas" element={<Navigate to="/gift-tracker" replace />} />
              <Route path="/milestones" element={<Navigate to="/relationship-notes" replace />} />
              <Route path="/personal-notes" element={<FeatureGate feature="personalNotes"><PersonalNotes /></FeatureGate>} />
              <Route path="/dashboard" element={<Navigate to="/calendar" replace />} />
              <Route path="/relationship-goals" element={<Navigate to="/relationship-notes" replace />} />
              <Route path="/relationship-notes" element={<RelationshipNotes />} />
              <Route path="/relationship-checkin" element={<RelationshipCheckIn />} />
              <Route path="/message-writer" element={<FeatureGate feature="aiMessageWriter"><MessageWriter /></FeatureGate>} />
              <Route path="/vacation-planner" element={<FeatureGate feature="vacationPlanner" premium><VacationPlanner /></FeatureGate>} />
            <Route path="/trip-idea" element={<FeatureGate feature="vacationPlanner" premium><TripIdeaReview /></FeatureGate>} />
              <Route path="/people" element={<People />} />
              <Route path="/occasions" element={<Occasions />} />
              <Route path="/groups" element={<Groups />} />
              <Route path="/groups/:groupId" element={<GroupDetail />} />
              <Route path="/pets" element={<Pets />} />
              <Route path="/me" element={<MyProfile />} />
              {/* Name, nickname and email in one place, with a review step
                  before any of them is saved. */}
              <Route path="/account" element={<AccountSettings />} />
              {/* The Family Vault dashboard: who is on the plan, what each seat
                  costs, and the way to add the next person. */}
              <Route path="/family" element={<FamilyPlan />} />
              {/* Progress keeps its Premium gate inside the hub, so History and
                  Timeline stay available to everyone. */}
              <Route path="/progress" element={<ProgressHub />} />
              {/* Review screen for the new icon pack (admin/owner review). */}
              <Route path="/icon-preview" element={<IconPreview />} />
              <Route path="/schedule-calendar" element={<Navigate to="/calendar" replace />} />
              <Route path="/calendar" element={<FindIt />} />
            <Route path="/find-it" element={<FindItHub />} />
            <Route path="/saved-items" element={<SavedItems />} />
            <Route path="/appreciation-calendar" element={<AppreciationCalendar />} />
            {/* Echo Words: a daily word game, kept self-contained so it never
                reaches into the care features around it. Premium, and included
                in the 7-day free trial (NoUghGate decides who is in). */}
            <Route path="/no-ugh" element={<FeatureGate feature="noUgh"><NoUghGate><EchoWords /></NoUghGate></FeatureGate>} />
            {/* A player's own record: wins, streaks and every word played. */}
            <Route path="/no-ugh/profile" element={<FeatureGate feature="noUgh"><NoUghGate><EchoProfile /></NoUghGate></FeatureGate>} />
            {/* The 30-second bonus round: rapid-fire words for extra points. */}
            <Route path="/no-ugh/ugh-mode" element={<FeatureGate feature="noUgh"><NoUghGate><UghMode /></NoUghGate></FeatureGate>} />
            <Route path="/echo-words" element={<Navigate to="/no-ugh" replace />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/card-builder" element={<CardBuilder />} />
            <Route path="/meals" element={<FeatureGate feature="groupMeals" premium><Meals /></FeatureGate>} />
            <Route path="/meals/dashboard" element={<FeatureGate feature="groupMeals" premium><MealDashboard /></FeatureGate>} />
            <Route path="/meals/:mealId" element={<FeatureGate feature="groupMeals" premium><MealDetail /></FeatureGate>} />
              <Route path="/search" element={<Search />} />
              <Route path="/chat" element={<FeatureGate feature="chatAssistant" premium><Chat /></FeatureGate>} />
              <Route path="/prayer" element={<FeatureGate feature="prayerPage"><Prayer /></FeatureGate>} />
              <Route path="/analytics" element={<Analytics />} />
              {/* Admin report of how members found FinBump, from the signup question. */}
              <Route path="/referral-report" element={<ReferralReport />} />
              <Route path="/growth" element={<GrowthDashboard />} />
              {/* Admin-only roster of paying members and their renewal dates. */}
              <Route path="/who-paid" element={<WhoPaid />} />
              {/* Admin roster of every app user with a Premium badge. */}
              <Route path="/members" element={<Members />} />
              {/* Admin-only probe for the iOS purchase bridge: what it exposes,
                  and what one sandbox subscription and one consumable return. */}
              <Route path="/iap-probe" element={<IapProbe />} />
              <Route path="/admin-insights" element={<AdminInsights />} />
              <Route path="/paywall" element={<Paywall />} />
              {/* The 7-day trial at a glance: days left, today's small wins. */}
              <Route path="/trial" element={<TrialDashboard />} />
              {/* Admin-only read-only preview of the new-user onboarding flow.
                  Renders the same Onboarding component with a flag that
                  disables saving, so the admin can review it end-to-end. */}
              <Route path="/onboarding" element={<OnboardingPreview adminPreview />} />
              <Route path="/future-upgrades" element={<FutureUpgrades />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/about-us" element={<AboutUsPage />} />
              <Route path="/user-guide" element={<UserGuide />} />
              <Route path="/little-steps" element={<LittleStepsGuide />} />
              {/* The whole encouraging-story library, readable and downloadable. */}
              <Route path="/stories" element={<StoriesLibrary />} />
              {/* Every passage the app draws from, searchable and downloadable. */}
              <Route path="/scriptures" element={<ScriptureLibrary />} />
              {/* The whole jokes library, readable and downloadable. */}
              <Route path="/jokes" element={<JokesLibrary />} />
              <Route path="/suggest-improvement" element={<SuggestImprovement />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
        </I18nProvider>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

// App.jsx owns the provider tree (AuthProvider → KeepsakeProvider → FinBumpGate).
// HMR on this file re-evaluates it, creating a new FinBumpGate that imports a
// fresh KeepsakeContext while the mounted KeepsakeProvider still holds the old
// one — causing "useKeepsake must be used within KeepsakeProvider". Declining
// HMR forces a clean full-page reload instead, matching keepsakeStore.jsx.
if (import.meta.hot) {
  import.meta.hot.decline();
}

export default App
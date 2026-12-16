import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarDays,
  CheckSquare,
  GraduationCap,
  LineChart,
  Mail,
  Menu,
  X,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useAuth } from '../context/AuthContext';

export function LandingPage() {
  const { user } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroImgError, setHeroImgError] = useState(false);
  const [aboutImgError, setAboutImgError] = useState(false);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactError('');
    const trimmedName = contactName.trim();
    const trimmedEmail = contactEmail.trim();
    const trimmedMsg = contactMessage.trim();

    if (trimmedName.length < 2) {
      setContactError('Please enter your name (at least 2 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmedEmail)) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (trimmedMsg.length < 10) {
      setContactError('Please enter a message of at least 10 characters.');
      return;
    }
    setContactSubmitted(true);
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  return (
    <div className="min-h-screen bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Top Bar: 3-zone contract */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-slate-950/95">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <Link
            to="/"
            className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 dark:text-white"
          >
            <BrandMark className="h-7 w-7" />
            <span className="font-display">STUDYFLOW</span>
          </Link>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300"
          >
            <a
              href="#about"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              About
            </a>
            <a
              href="#features"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              How It Works
            </a>
            <a
              href="#contact"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-blue-600 dark:hover:text-blue-400"
            >
              Contact
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-4 shrink-0">
            {user ? (
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="text-sm font-semibold text-slate-700 transition-colors hover:text-blue-600 whitespace-nowrap shrink-0 dark:text-slate-200 dark:hover:text-blue-400"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 md:hidden dark:border-slate-800 dark:text-slate-200"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-6 py-4 md:hidden dark:border-slate-800 dark:bg-slate-950">
            <nav className="flex flex-col gap-3 text-sm font-medium text-slate-700 dark:text-slate-200">
              <a href="#about" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                About
              </a>
              <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Features
              </a>
              <a href="#workflow" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                How It Works
              </a>
              <a href="#contact" onClick={() => setMobileMenuOpen(false)} className="py-1.5">
                Contact
              </a>
            </nav>
            <div className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
              {user ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg border border-slate-200 px-4 py-2.5 text-center text-sm font-semibold text-slate-800 dark:border-slate-700 dark:text-slate-100"
                  >
                    Log In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-lg bg-blue-600 px-4 py-2.5 text-center text-sm font-semibold text-white"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section id="home" className="border-b border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-16 lg:grid-cols-12 lg:items-stretch lg:py-20">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
              Student Task &amp; Academic Productivity Platform
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight text-slate-900 dark:text-white"
              style={{
                fontSize: 'clamp(2.25rem, 4vw, 3.35rem)',
                lineHeight: 1.12,
                textWrap: 'balance',
              }}
            >
              Organize Your Tasks. Manage Your Time. Achieve Your Goals.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              STUDYFLOW is your personal productivity companion. Manage assignments, organize academic tasks,
              track deadlines and monitor your daily progress with one simple platform.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 whitespace-nowrap shrink-0"
              >
                {user ? 'Go to Dashboard' : 'Create Free Account'}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {!user && (
                <Link
                  to="/login"
                  className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  Log In
                </Link>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>Assignments &amp; Exam Prep</span>
              <span aria-hidden="true">·</span>
              <span>Interactive Academic Calendar</span>
              <span aria-hidden="true">·</span>
              <span>Real-Time Progress Charts</span>
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-6">
            <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="aspect-[16/9] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
                {!heroImgError ? (
                  <img
                    src="/src/assets/images/hero_study_workspace_1797417729610.jpg"
                    alt="Minimalist student study desk with laptop calendar and academic notebook"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-6 text-center dark:from-slate-800 dark:to-indigo-950">
                    <BookOpen className="h-10 w-10 text-blue-600 dark:text-blue-400" />
                    <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                      STUDYFLOW Workspace
                    </p>
                  </div>
                )}
              </div>

              {/* Structured workspace preview strip */}
              <div className="border-t border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    Academic Schedule Overview
                  </span>
                  <span className="font-mono tabular-nums">Tasks · Deadlines · Analytics</span>
                </div>
                <div className="mt-3 grid grid-cols-3 divide-x divide-slate-200 rounded-lg border border-slate-200 bg-slate-50/60 dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-950/60">
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Task Categories</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                      6
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Deadline Alerts</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                      Automatic
                    </p>
                  </div>
                  <div className="p-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">Calendar Views</p>
                    <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-indigo-600 dark:text-indigo-400">
                      Month &amp; Week
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5">
            <div className="h-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              {!aboutImgError ? (
                <img
                  src="/src/assets/images/feature_academic_planning_1797417729568.jpg"
                  alt="College textbooks and weekly planner arranged neatly on a desk"
                  referrerPolicy="no-referrer"
                  onError={() => setAboutImgError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-64 w-full items-center justify-center bg-slate-100 dark:bg-slate-800">
                  <GraduationCap className="h-10 w-10 text-indigo-600" />
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-7">
            <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
              About STUDYFLOW
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Built for how students actually manage coursework and deadlines
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              College semesters and school terms combine daily study sessions, lab assignments, group projects,
              and exam preparation across multiple subjects. Scattered sticky notes and generic checklists make
              it easy to overlook a submission date.
            </p>
            <p className="mt-3 text-base leading-relaxed text-slate-600 dark:text-slate-300">
              STUDYFLOW brings your tasks, subject-wise assignments, deadline calendar, and completion analytics
              together in one private workspace so you always know what is due today, what needs focus this week,
              and how steadily you are progressing.
            </p>

            <div className="mt-6 grid gap-4 border-t border-slate-200 pt-6 sm:grid-cols-3 dark:border-slate-800">
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Private by Account</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Every task, assignment, and chart belongs strictly to your signed-in account.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Course-Focused</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Separate coursework assignments by subject alongside daily study and exam tasks.
                </p>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Live Calculations</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  Completion rates and overdue alerts compute directly from your saved schedule.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Asymmetric Bento Grid */}
      <section id="features" className="border-y border-slate-200/80 bg-slate-50/70 py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
              Core Capabilities
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Everything required to stay ahead of every deadline
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-white p-6 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                  <CheckSquare className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Complete Task Management &amp; Filtering
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Assignment · Study · Examination · Project · Personal · Other
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Create tasks with start dates, due dates, priority levels, status tracking (Pending, In Progress,
                Completed), and personal study notes. Search instantly by title, filter by category or priority,
                and sort by nearest deadline.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Assignment Tracker
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Organize coursework by subject name, assigned date, and submission deadline. Highlight overdue
                items automatically and mark assignments as submitted in one click.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Monthly &amp; Weekly Calendar
                </h3>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Inspect every task due date and assignment deadline across monthly or weekly views. Click any
                date to see its scheduled deliverables and overdue alerts.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 md:col-span-2 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                  <LineChart className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                    Productivity Analytics &amp; Deadline Reminders
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Daily completion rate · Weekly trends · Category distribution
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Visualize completed versus pending tasks, weekly momentum, and category breakdowns with live
                charts calculated from your database records—paired with automatic in-app reminders for upcoming
                and overdue deadlines.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works & Student Benefits */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-16 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
              How It Works
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Three steps to a calmer semester
            </h2>
            <div className="mt-8 space-y-6">
              <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  01. Create your student workspace
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Sign up with your name and email. Your account keeps your tasks, assignments, and notification
                  preferences isolated and accessible across devices.
                </p>
              </div>
              <div className="border-b border-slate-200 pb-6 dark:border-slate-800">
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  02. Log tasks and subject assignments
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Add daily study sessions, exam revisions, and course assignments with clear priorities and
                  deadlines in seconds.
                </p>
              </div>
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  03. Track daily progress and deadlines
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  Start each day on your dashboard to review today&apos;s workload, check upcoming calendar dates,
                  and watch your completion rate grow.
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-8 lg:col-span-6 dark:border-slate-800 dark:bg-slate-900/70">
            <p className="text-xs font-semibold tracking-wide text-indigo-600 dark:text-indigo-400">
              Benefits for Students
            </p>
            <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
              Designed to reduce academic overwhelm
            </h3>
            <ul className="mt-6 space-y-4">
              {[
                {
                  title: 'Zero missed assignment submissions',
                  detail: 'Overdue and approaching deadlines surface automatically on your dashboard and calendar.',
                },
                {
                  title: 'Clear daily priority focus',
                  detail: 'High, medium, and low priority levels keep critical exam prep ahead of minor errands.',
                },
                {
                  title: 'Subject-by-subject organization',
                  detail: 'Filter your assignment queue by course subject and separate pending work from submitted items.',
                },
                {
                  title: 'Honest productivity visibility',
                  detail: 'Daily, weekly, and monthly completion rates show real progress without guesswork.',
                },
              ].map((benefit) => (
                <li key={benefit.title} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{benefit.title}</p>
                    <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-300">{benefit.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 border-t border-slate-200 pt-6 dark:border-slate-800">
              <Link
                to={user ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                {user ? 'Return to Workspace' : 'Get Started with STUDYFLOW'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="border-t border-slate-200/80 bg-slate-50/70 py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold tracking-wide text-blue-600 dark:text-blue-400">
              Contact
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl dark:text-white">
              Questions or feedback about STUDYFLOW?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Reach out with suggestions for academic workflows, accessibility improvements, or campus deployment
              feedback.
            </p>
            <div className="mt-6 flex items-center gap-3 text-sm text-slate-700 dark:text-slate-300">
              <Mail className="h-4 w-4 text-blue-600 dark:text-blue-400" />
              <span>support@studyflow.app</span>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleContactSubmit}
              noValidate
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              {contactSubmitted && (
                <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300">
                  Thank you for your message. Your inquiry has been recorded locally for review.
                </div>
              )}
              {contactError && (
                <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
                  {contactError}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
                <div>
                  <label htmlFor="contact-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="alex@university.edu"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                  />
                </div>
              </div>

              <div className="mt-4">
                <label htmlFor="contact-message" className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Share how you plan to use STUDYFLOW for your courses..."
                  className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                />
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700"
                >
                  Send Message
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 sm:flex-row">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
            <BrandMark className="h-5 w-5" />
            <span className="font-display">STUDYFLOW</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-slate-500 dark:text-slate-400">
            <a href="#about" className="hover:text-slate-900 dark:hover:text-white">
              About
            </a>
            <a href="#features" className="hover:text-slate-900 dark:hover:text-white">
              Features
            </a>
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
              Log In
            </Link>
            <Link to="/register" className="hover:text-slate-900 dark:hover:text-white">
              Sign Up
            </Link>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            &copy; {new Date().getFullYear()} STUDYFLOW. Student Task &amp; Productivity Manager.
          </p>
        </div>
      </footer>
    </div>
  );
}

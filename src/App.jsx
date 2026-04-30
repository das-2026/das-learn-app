import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { generateCourse, generateLesson, generateCourseTest } from "./lib/openai";
import { fetchSpeech } from "./lib/elevenlabs";
import LandingPage from "./LandingPage";
import Dashboard from "./Dashboard";
import { db, seedIfEmpty } from "./db/db";
import { useCourses, useDashboardKpis, useStudents, usePayments, useCertificates, useAssessments, useActivity, useEnrollmentsByStudent, addCourse, enroll, updateEnrollmentProgress, issueCertificate, saveCourseContent, getCourseContent } from "./db/hooks";
import {
  BookOpen,
  GraduationCap,
  Headphones,
  LayoutDashboard,
  Users,
  Wallet,
  Award,
  BarChart3,
  Plus,
  Play,
  Pause,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Search,
  Settings,
  Bell,
  Mic2,
  Layers,
  ClipboardCheck,
  CreditCard,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Target,
  ArrowRight,
  FileText,
  Database,
  Timer,
  TrendingUp,
  Volume2,
  VolumeX,
  Download,
  Star,
  BookMarked,
  GraduationCap as GradCap,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  UserPlus,
  Globe,
  BookMarked as BookCheck,
  Medal,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";


const slides = [
  {
    title: "Welcome to the Lesson",
    body: "This lesson introduces the core ideas through structured slides and AI audio tutor explanations instead of videos.",
    narration:
      "Welcome to DasLearn Virtual Uni. In this lesson, I will guide you step by step using clear slides and audio explanations.",
  },
  {
    title: "Learning Objectives",
    body: "By the end of this lesson, learners should explain the concept, apply it in real situations, and answer a short quiz.",
    narration:
      "Our focus is understanding, application, and assessment. Read the objectives, then listen carefully to each explanation.",
  },
  {
    title: "Scenario-Based Learning",
    body: "Learners are given realistic problems and guided to solve them using course knowledge.",
    narration:
      "DasLearn uses scenarios because learners remember better when lessons are connected to real life.",
  },
];



const navItems = [
  { name: "Home", icon: LayoutDashboard },
  { name: "Admin", icon: ShieldCheck },
  { name: "Course Builder", icon: Layers },
  { name: "AI Lesson Player", icon: Headphones },
  { name: "Assessments", icon: ClipboardCheck },
  { name: "Payments", icon: CreditCard },
  { name: "Certificates", icon: Award },
  { name: "Reports", icon: BarChart3 },
];

const navGroups = [
  {
    label: null,
    items: [
      { name: "Home", icon: LayoutDashboard },
    ],
  },
  {
    label: "Academic",
    items: [
      { name: "Admin",           icon: ShieldCheck },
      { name: "Course Builder",  icon: Layers },
      { name: "AI Lesson Player",icon: Headphones },
      { name: "Assessments",     icon: ClipboardCheck },
    ],
  },
  {
    label: "Finance & Records",
    items: [
      { name: "Payments",    icon: CreditCard },
      { name: "Certificates",icon: Award },
      { name: "Reports",     icon: BarChart3 },
    ],
  },
];

function Sidebar({ page, setPage, open, setOpen, onExitToLanding }) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setOpen(false)} />
      )}
      <aside
        className={
          (open ? "translate-x-0" : "-translate-x-full") +
          " lg:translate-x-0 fixed lg:sticky top-0 z-40 h-screen w-72 bg-slate-950 text-white flex flex-col transition-transform overflow-hidden"
        }
      >
        {/* Brand */}
        <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 text-white grid place-items-center font-black text-sm shadow-lg shadow-blue-500/30">
              DL
            </div>
            <div>
              <h1 className="font-black text-white leading-tight tracking-tight">DasLearn</h1>
              <p className="text-[11px] text-slate-400 font-medium">Virtual University</p>
            </div>
          </div>
          <button type="button" className="lg:hidden p-1.5 rounded-xl hover:bg-white/10 transition" onClick={() => setOpen(false)}>
            <X size={18} />
          </button>
        </div>

        {/* Admin badge */}
        <div className="px-5 py-3">
          <div className="flex items-center gap-2 rounded-2xl bg-white/5 border border-white/10 px-3 py-2">
            <div className="h-7 w-7 rounded-xl bg-violet-600/80 grid place-items-center shrink-0">
              <ShieldCheck size={13} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">Admin Portal</p>
              <p className="text-[10px] text-slate-500">Institution Manager</p>
            </div>
            <div className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 pb-3 space-y-1 scrollbar-none">
          {navGroups.map((group, gi) => (
            <div key={gi} className={gi > 0 ? "pt-4" : ""}>
              {group.label && (
                <p className="px-3 mb-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-[0.1em]">
                  {group.label}
                </p>
              )}
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = page === item.name;
                return (
                  <button
                    type="button"
                    key={item.name}
                    onClick={() => { setPage(item.name); setOpen(false); }}
                    className={
                      "w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-all " +
                      (active
                        ? "bg-white text-slate-950 shadow-sm font-bold"
                        : "text-slate-400 hover:bg-white/8 hover:text-white")
                    }
                  >
                    <div className={`h-7 w-7 rounded-xl grid place-items-center shrink-0 transition-colors ${
                      active ? "bg-slate-950 text-white" : "text-slate-500"
                    }`}>
                      <Icon size={15} />
                    </div>
                    <span className="text-sm">{item.name}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 pb-5 space-y-2 border-t border-white/5 pt-3">
          <button
            type="button"
            onClick={onExitToLanding}
            className="w-full flex items-center gap-3 rounded-2xl px-3 py-2.5 text-slate-400 hover:text-white hover:bg-white/8 transition text-sm"
          >
            <div className="h-7 w-7 rounded-xl text-slate-500 grid place-items-center shrink-0">
              <Globe size={15} />
            </div>
            Back to Website
          </button>
        </div>
      </aside>
    </>
  );
}

function Topbar({ setOpen, page }) {
  const pageDescriptions = {
    Home: "Overview & analytics",
    Admin: "Manage students, payments & courses",
    "Course Builder": "Create AI-powered or manual courses",
    "AI Lesson Player": "Preview and test lesson delivery",
    Assessments: "Quizzes, exams & assignments",
    Payments: "Revenue, invoices & subscriptions",
    Certificates: "Issue and manage certificates",
    Reports: "Analytics & performance reports",
  };
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-4">
        <button type="button" className="lg:hidden p-2 rounded-xl hover:bg-slate-100 transition" onClick={() => setOpen(true)}>
          <Menu size={20} />
        </button>
        <div className="hidden md:block">
          <h2 className="font-black text-slate-900 text-base leading-tight">{page}</h2>
          <p className="text-xs text-slate-400 mt-0.5">{pageDescriptions[page] ?? ""}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative hidden lg:block">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
          <input
            className="pl-9 pr-4 py-2 rounded-2xl border border-slate-200 bg-slate-50 w-56 outline-none focus:ring-2 focus:ring-violet-200 focus:border-violet-300 text-sm transition"
            placeholder="Search…"
          />
        </div>
        <button type="button" className="relative h-9 w-9 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition">
          <Bell size={16} className="text-slate-500" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-violet-500" />
        </button>
        <button type="button" className="h-9 w-9 rounded-xl border border-slate-200 hover:bg-slate-50 flex items-center justify-center transition">
          <Settings size={16} className="text-slate-500" />
        </button>
        <div className="flex items-center gap-2 ml-1 pl-3 border-l border-slate-200">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-violet-600 to-blue-600 text-white grid place-items-center font-bold text-sm shadow-sm">
            A
          </div>
          <div className="hidden lg:block">
            <p className="text-xs font-bold text-slate-900 leading-tight">Admin</p>
            <p className="text-[10px] text-slate-400">Institution</p>
          </div>
        </div>
      </div>
    </header>
  );
}

function StatCard({ label, value, Icon }) {
  return (
    <Card className="rounded-3xl shadow-sm border-slate-200">
      <CardContent className="p-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <h3 className="text-2xl font-black mt-1">{value}</h3>
        </div>
        <div className="h-12 w-12 rounded-2xl bg-slate-100 grid place-items-center">
          <Icon size={22} />
        </div>
      </CardContent>
    </Card>
  );
}

function Home() {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-slate-950 text-white overflow-hidden">
        <div className="grid lg:grid-cols-2 gap-6 p-8 lg:p-12 items-center">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm mb-5">
              <Sparkles size={16} /> AI Audio Tutor University
            </div>
            <h2 className="text-4xl lg:text-6xl font-black leading-tight">
              DasLearn Virtual Uni
            </h2>
            <p className="mt-5 text-slate-300 text-lg max-w-xl">
              A full self-paced online university built around interactive slides, AI audio narration, assessments, certificates, payments, and institutional dashboards.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Button className="rounded-2xl bg-white text-slate-950 hover:bg-slate-200">
                Create Course
              </Button>
              <Button
                variant="outline"
                className="rounded-2xl border-white/30 text-white hover:bg-white/10"
              >
                Explore Courses
              </Button>
            </div>
          </motion.div>

          <div className="grid grid-cols-2 gap-4">
            {["AI Slides", "Audio Tutor", "Quizzes", "Certificates"].map((item, index) => (
              <motion.div
                key={item}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.08 }}
                className="rounded-3xl bg-white/10 p-6 min-h-32"
              >
                <CheckCircle2 className="mb-4" />
                <p className="font-bold">{item}</p>
                <p className="text-xs text-slate-300 mt-2">
                  Modern online learning feature.
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <StatsGrid />
      <CourseGrid />
    </div>
  );
}

function StatsGrid() {
  const kpis = useDashboardKpis();
  const items = [
    { label: "Active Students",   value: kpis?.studentCount?.toLocaleString() ?? "…", icon: Users },
    { label: "Published Courses", value: kpis?.courseCount?.toLocaleString()  ?? "…", icon: BookOpen },
    { label: "Total Revenue",     value: kpis?.revenue ? `GH₵${(kpis.revenue / 1000).toFixed(1)}K` : "…", icon: Wallet },
    { label: "Certificates",      value: kpis?.certCount?.toLocaleString()   ?? "…", icon: Award },
  ];
  return (
    <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-4">
      {items.map((stat) => (
        <StatCard key={stat.label} label={stat.label} value={stat.value} Icon={stat.icon} />
      ))}
    </div>
  );
}

function CourseGrid() {
  const courses = useCourses();
  return (
    <section>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-2xl font-black">Course Catalogue</h3>
        <Button className="rounded-2xl">
          <Plus size={16} className="mr-2" /> New Course
        </Button>
      </div>
      <div className="grid lg:grid-cols-3 gap-4">
        {courses.map((course) => (
          <Card key={course.id} className="rounded-3xl shadow-sm overflow-hidden">
            <div className="h-32 bg-gradient-to-br from-slate-800 to-slate-500" />
            <CardContent className="p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs rounded-full bg-slate-100 px-3 py-1">
                  {course.level}
                </span>
                <span className="text-xs rounded-full bg-emerald-50 text-emerald-700 px-3 py-1">
                  {course.status}
                </span>
              </div>
              <h4 className="mt-4 text-lg font-black leading-snug">{course.title}</h4>
              <p className="text-sm text-slate-500 mt-2">
                {course.modules} modules • {course.lessons} lessons • {course.students} students
              </p>
              <div className="mt-5">
                <div className="flex justify-between text-sm mb-2">
                  <span>Progress</span>
                  <span>{course.progress}%</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100">
                  <div
                    className="h-2 rounded-full bg-slate-950"
                    style={{ width: course.progress + "%" }}
                  />
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between">
                <p className="font-black">{course.price}</p>
                <Button variant="outline" className="rounded-2xl">
                  Open
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

function Admin() {
  const courses = useCourses();
  const students = useStudents();
  const payments = usePayments();
  const certificates = useCertificates();
  const activity = useActivity(8);
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black">Admin Dashboard</h2>
      <StatsGrid />

      {/* Recent Activity */}
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-black text-xl mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {activity.map((item) => (
              <div key={item.id} className="flex items-start gap-3 text-sm">
                <span className="h-2 w-2 rounded-full bg-violet-500 mt-2 shrink-0" />
                <div>
                  <p className="text-slate-700">{item.message}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{new Date(item.createdAt).toLocaleTimeString()}</p>
                </div>
              </div>
            ))}
            {activity.length === 0 && <p className="text-slate-400 text-sm">No activity yet.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Students Table */}
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-black text-xl mb-4">Students</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-3 font-semibold">Name</th>
                  <th className="pb-3 font-semibold">Email</th>
                  <th className="pb-3 font-semibold">Phone</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 font-medium">{s.name}</td>
                    <td className="py-3 text-slate-500">{s.email}</td>
                    <td className="py-3 text-slate-500">{s.phone}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        s.status === "Active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"
                      }`}>{s.status}</span>
                    </td>
                    <td className="py-3 text-slate-400">{new Date(s.joinedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {students.length === 0 && <p className="text-slate-400 py-4 text-sm">No students yet.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-black text-xl mb-4">Payments</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-3 font-semibold">Reference</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Method</th>
                  <th className="pb-3 font-semibold">Status</th>
                  <th className="pb-3 font-semibold">Date</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 font-mono text-xs">{p.reference}</td>
                    <td className="py-3 font-bold">{p.currency}{p.amount}</td>
                    <td className="py-3 text-slate-500">{p.method}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        p.status === "Paid" ? "bg-emerald-100 text-emerald-700" :
                        p.status === "Pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                      }`}>{p.status}</span>
                    </td>
                    <td className="py-3 text-slate-400">{new Date(p.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {payments.length === 0 && <p className="text-slate-400 py-4 text-sm">No payments yet.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Certificates Table */}
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-black text-xl mb-4">Certificates Issued</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-slate-500 border-b">
                  <th className="pb-3 font-semibold">Certificate Code</th>
                  <th className="pb-3 font-semibold">Student ID</th>
                  <th className="pb-3 font-semibold">Grade</th>
                  <th className="pb-3 font-semibold">Issued</th>
                </tr>
              </thead>
              <tbody>
                {certificates.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="py-3 font-mono text-xs font-bold">{c.certificateCode}</td>
                    <td className="py-3 text-slate-500">#{c.studentId}</td>
                    <td className="py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                        c.grade === "Distinction" ? "bg-violet-100 text-violet-700" :
                        c.grade === "Merit" ? "bg-blue-100 text-blue-700" : "bg-emerald-100 text-emerald-700"
                      }`}>{c.grade}</span>
                    </td>
                    <td className="py-3 text-slate-400">{new Date(c.issuedAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {certificates.length === 0 && <p className="text-slate-400 py-4 text-sm">No certificates yet.</p>}
          </div>
        </CardContent>
      </Card>

      {/* Live Courses */}
      <Card className="rounded-3xl">
        <CardContent className="p-6">
          <h3 className="font-black text-xl mb-4">Live Courses</h3>
          <div className="space-y-3">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex items-center justify-between rounded-2xl border p-4"
              >
                <div>
                  <p className="font-bold">{course.title}</p>
                  <p className="text-sm text-slate-500">
                    {course.modules} modules generated
                  </p>
                </div>
                <span className={`text-xs rounded-full px-3 py-1 font-semibold ${
                  course.status === "Published" ? "bg-emerald-100 text-emerald-700" :
                  course.status === "Draft" ? "bg-slate-100 text-slate-500" : "bg-amber-100 text-amber-700"
                }`}>{course.status}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Lesson Player ───────────────────────────────────────────────────────────
function LessonPlayer({ activeLesson, onBack, onComplete, lessonCache }) {
  const { enrollment, course } = activeLesson;
  const progress     = enrollment.progress || 0;
  const totalLessons = course.lessons || 10;
  const lessonNumber = Math.max(1, Math.ceil((progress / 100) * totalLessons));

  const [slideData,        setSlideData]        = useState(null);
  const [mode,             setMode]             = useState("slides"); // "slides" | "slide-quiz" | "results"
  const [slideIndex,       setSlideIndex]       = useState(0);
  const [slideQuizIndex,   setSlideQuizIndex]   = useState(0);  // question idx within current slide's quiz
  const [slideQuizAnswers, setSlideQuizAnswers] = useState({}); // { slideIdx: { qIdx: answerIdx } }
  const [inputs,           setInputs]           = useState({});  // slideIndex → student text reply
  const [generating,       setGenerating]       = useState(false);
  const [genError,         setGenError]         = useState(null);

  // ── ElevenLabs TTS ────────────────────────────────────────────────────
  const [speaking,     setSpeaking]     = useState(false);
  const [speakLoading, setSpeakLoading] = useState(false);
  const audioRef = useRef(null);

  function stopAudio() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setSpeaking(false);
  }

  // Stop when slide/mode changes
  // Auto-stop on quiz index change; auto-play tutorScript when slide changes in slides mode
  useEffect(() => {
    stopAudio();
    if (mode === "slides" && slide?.tutorScript) {
      const t = setTimeout(() => speakText(slide.tutorScript), 450);
      return () => clearTimeout(t);
    }
  }, [slideIndex, mode]); // eslint-disable-line

  useEffect(() => { stopAudio(); }, [slideQuizIndex]); // eslint-disable-line

  // Stop and clean up on unmount
  useEffect(() => () => stopAudio(), []); // eslint-disable-line

  async function speakText(text) {
    if (!text?.trim()) return;
    stopAudio();
    setSpeakLoading(true);
    try {
      const url = await fetchSpeech(text);
      const audio = new Audio(url);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => setSpeaking(false);
      await audio.play();
      setSpeaking(true);
    } catch (err) {
      console.error("ElevenLabs TTS error:", err);
    } finally {
      setSpeakLoading(false);
    }
  }

  // Auto-play lesson intro when new lesson data arrives
  useEffect(() => {
    if (!slideData?.lessonIntro) return;
    let active = true;
    const timer = setTimeout(() => { if (active) speakText(slideData.lessonIntro); }, 800);
    return () => { active = false; clearTimeout(timer); };
  }, [slideData?.lessonTitle]); // eslint-disable-line

  function getSpeakText() {
    if (mode === "slides" && slide) return slide.tutorScript || slide.tutorNote || slide.body || "";
    if (mode === "slide-quiz" && currentSlideQ) {
      const base = `Question ${slideQuizIndex + 1}. ${currentSlideQ.question}`;
      const exp  = currentSlideAnswered !== undefined ? ` ${currentSlideQ.explanation}` : "";
      return base + exp;
    }
    if (mode === "results") {
      if (pct >= 90) return `Exceptional result! You scored ${pct}% across all ${slides.length} slide quizzes, demonstrating strong mastery of "${slideData?.lessonTitle}".`;
      if (pct >= 70) return `Good work! You scored ${pct}% on "${slideData?.lessonTitle}". Review any slides where you missed questions before moving on.`;
      return `You scored ${pct}% on "${slideData?.lessonTitle}". I recommend revisiting the slides and retaking the quizzes — understanding this material is critical for later lessons.`;
    }
    return "";
  }

  async function handleSpeak() {
    if (speaking) { stopAudio(); return; }
    await speakText(getSpeakText());
  }

  useEffect(() => {
    const cacheKey = `v2-${course.id}-${lessonNumber}`;
    if (lessonCache.current[cacheKey]) { setSlideData(lessonCache.current[cacheKey]); return; }
    setGenerating(true); setGenError(null); setSlideData(null);

    // Check IndexedDB for pre-generated content first
    getCourseContent(course.id, "lesson", lessonNumber).then(stored => {
      if (stored?.content) {
        lessonCache.current[cacheKey] = stored.content;
        setSlideData(stored.content);
        setGenerating(false);
        return;
      }
      // Fall back to on-demand generation
      generateLesson({
        courseTitle:    course.title,
        courseOverview: course.overview || course.title,
        level:          course.level   || "Certificate",
        lessonNumber,
        totalLessons,
        syllabus:       course.syllabus || "",
      }).then(async data => {
        await saveCourseContent(course.id, "lesson", lessonNumber, data);
        lessonCache.current[cacheKey] = data;
        setSlideData(data);
      }).catch(err => setGenError(err.message || "Generation failed"))
        .finally(() => setGenerating(false));
    }).catch(() => {
      // If DB read fails, generate directly
      generateLesson({
        courseTitle:    course.title,
        courseOverview: course.overview || course.title,
        level:          course.level   || "Certificate",
        lessonNumber,
        totalLessons,
        syllabus:       course.syllabus || "",
      }).then(data => {
        lessonCache.current[cacheKey] = data;
        setSlideData(data);
      }).catch(err => setGenError(err.message || "Generation failed"))
        .finally(() => setGenerating(false));
    });
  }, []); // eslint-disable-line

  const slides      = slideData?.slides || [];
  const totalS      = slides.length || 6;
  const slide       = slides[slideIndex];
  const slideQuiz   = slide?.quiz || [];
  const currentSlideQ        = slideQuiz[slideQuizIndex];
  const currentSlideAnswered = slideQuizAnswers[slideIndex]?.[slideQuizIndex];

  // Aggregate score across all per-slide quizzes
  let totalCorrect  = 0;
  let totalAnswered = 0;
  slides.forEach((s, si) => {
    (s.quiz || []).forEach((q, qi) => {
      const ans = slideQuizAnswers[si]?.[qi];
      if (ans !== undefined) { totalAnswered++; if (ans === q.correctIndex) totalCorrect++; }
    });
  });
  const totalPossible      = slides.length * 5;
  const pct                = totalPossible > 0 ? Math.round((totalCorrect / totalPossible) * 100) : 0;
  const allQuizzesComplete = slides.length > 0 &&
    slides.every((s, si) => (s.quiz || []).every((_, qi) => slideQuizAnswers[si]?.[qi] !== undefined));

  // ── Nav strip ───────────────────────────────────────────────────────────
  function NavStrip() {
    if (!slideData) return null;
    return (
      <div className="flex items-center gap-1 overflow-x-auto shrink-0 pb-3 mb-2">
        {slides.map((s, i) => {
          const quiz       = s.quiz || [];
          const answered   = quiz.filter((_, qi) => slideQuizAnswers[i]?.[qi] !== undefined).length;
          const quizDone   = quiz.length > 0 && answered === quiz.length;
          const isCurrent  = (mode === "slides" || mode === "slide-quiz") && slideIndex === i;
          return (
            <button key={i} type="button"
              onClick={() => { setSlideIndex(i); setSlideQuizIndex(0); setMode("slides"); }}
              className={`relative h-9 w-9 rounded-xl text-xs font-bold shrink-0 transition-all ${
                isCurrent
                  ? "bg-violet-600 text-white scale-105 ring-2 ring-violet-300"
                  : quizDone
                  ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                  : "bg-slate-100 text-slate-400 hover:bg-slate-200"
              }`}>
              {i + 1}
              {quizDone && !isCurrent && (
                <span className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-emerald-500 flex items-center justify-center">
                  <CheckCircle2 size={9} className="text-white" />
                </span>
              )}
            </button>
          );
        })}
        <div className="h-6 w-px bg-slate-200 mx-1.5 shrink-0" />
        <button type="button"
          disabled={!allQuizzesComplete}
          onClick={() => setMode("results")}
          className={`flex items-center gap-1.5 px-3 h-9 rounded-xl text-xs font-bold shrink-0 transition ${
            mode === "results"
              ? "bg-emerald-600 text-white"
              : allQuizzesComplete
              ? "bg-slate-100 text-slate-500 hover:bg-slate-200"
              : "bg-slate-50 text-slate-300 cursor-not-allowed"
          }`}>
          <Award size={13} /> Results
        </button>
      </div>
    );
  }

  // ── Loading / error states ───────────────────────────────────────────────
  if (generating) return (
    <div className="flex flex-col items-center justify-center" style={{ minHeight: 520 }}>
      <Loader2 size={44} className="animate-spin text-violet-400 mb-4" />
      <p className="font-bold text-slate-700 text-lg">AI is building your lesson…</p>
      <p className="text-slate-400 mt-1">Generating 6 slides + quiz for "{course.title}"</p>
    </div>
  );
  if (genError) return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ minHeight: 520 }}>
      <p className="font-bold text-red-500 text-lg">Could not generate lesson</p>
      <p className="text-slate-400 text-sm">{genError}</p>
      <Button className="rounded-2xl" onClick={() => { const k=`v2-${course.id}-${lessonNumber}`; delete lessonCache.current[k]; setGenerating(true); setGenError(null); generateLesson({ courseTitle: course.title, courseOverview: course.overview||course.title, level: course.level||"Certificate", lessonNumber, totalLessons, syllabus: course.syllabus||"" }).then(d=>{lessonCache.current[k]=d;setSlideData(d);}).catch(e=>setGenError(e.message)).finally(()=>setGenerating(false)); }}>Retry</Button>
    </div>
  );

  return (
    <div className="flex flex-col gap-3" style={{ minHeight: "calc(100vh - 96px)" }}>

      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="flex items-center gap-3 flex-wrap shrink-0">
        <Button variant="outline" className="rounded-2xl shrink-0" onClick={onBack}>
          <ChevronLeft size={16} className="mr-1" /> Dashboard
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400 truncate">{course.title} · Lesson {lessonNumber} of {totalLessons}</p>
          <p className="font-black text-base truncate leading-tight">
            {slideData?.lessonTitle || "Loading…"}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <div className="h-2 w-28 rounded-full bg-slate-100 hidden sm:block">
            <div className="h-2 rounded-full bg-violet-500 transition-all" style={{ width: `${progress}%` }} />
          </div>
          <span className="text-sm font-bold text-violet-600">{progress}% complete</span>
        </div>
      </div>

      {/* ── Lesson nav strip ─────────────────────────────────────────── */}
      <NavStrip />

      {/* ── Main flex area ───────────────────────────────────────────── */}
      <div className="flex-1 flex gap-4 min-h-0" style={{ minHeight: 580 }}>

        {/* ════════════ SLIDE / QUIZ / RESULTS PANE ════════════════════ */}
        <div className="flex-1 bg-white rounded-[2rem] flex flex-col overflow-hidden border border-slate-100 shadow-sm">

          {/* Pane header */}
          <div className="px-8 lg:px-12 pt-7 pb-3 border-b border-slate-50 shrink-0 flex items-center justify-between gap-4">
            {mode === "slides" && (
              <>
                <span className="text-xs font-bold text-violet-500 uppercase tracking-widest">
                  Slide {slideIndex + 1} / {totalS}
                </span>
                {slideData?.learningObjective && (
                  <span className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 max-w-xs truncate">
                    <Target size={11} /> {slideData.learningObjective}
                  </span>
                )}
              </>
            )}
            {mode === "slide-quiz" && (
              <>
                <span className="text-xs font-bold text-violet-500 uppercase tracking-widest">
                  Slide {slideIndex + 1} Quiz · Question {slideQuizIndex + 1} / 5
                </span>
                <span className="text-xs bg-violet-100 text-violet-700 px-2 py-0.5 rounded-full font-semibold hidden sm:block">Scenario-based</span>
              </>
            )}
            {mode === "results" && (
              <span className="text-xs font-bold text-emerald-600 uppercase tracking-widest">
                Lesson Results
              </span>
            )}
          </div>

          {/* Scrollable content */}
          <div className="flex-1 overflow-y-auto px-8 lg:px-12 py-8">
            <AnimatePresence mode="wait">

              {/* ── SLIDES ── */}
              {mode === "slides" && slide && (
                <motion.div key={`slide-${slideIndex}`}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22 }}>
                  <h2 className="text-4xl lg:text-5xl font-black leading-tight text-slate-950">{slide.title}</h2>
                  <p className="mt-6 text-lg lg:text-xl text-slate-600 leading-relaxed">{slide.body}</p>
                  {slide.keyPoints?.length > 0 && (
                    <ul className="mt-8 space-y-4">
                      {slide.keyPoints.map((pt, i) => (
                        <motion.li key={i}
                          initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.08 + i * 0.07 }}
                          className="flex items-start gap-4">
                          <span className="h-7 w-7 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center text-sm font-black shrink-0 mt-0.5">
                            {i + 1}
                          </span>
                          <span className="text-slate-700 text-base lg:text-lg leading-relaxed">{pt}</span>
                        </motion.li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}

              {/* ── SLIDE QUIZ ── */}
              {mode === "slide-quiz" && currentSlideQ && (
                <motion.div key={`sqz-${slideIndex}-${slideQuizIndex}`}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22 }}>
                  <p className="text-xs font-bold text-violet-500 uppercase tracking-widest mb-4">
                    Slide {slideIndex + 1} Quiz · Q{slideQuizIndex + 1} of 5
                  </p>
                  <h3 className="text-2xl lg:text-3xl font-black text-slate-950 leading-snug">
                    {currentSlideQ.question}
                  </h3>
                  <div className="mt-8 space-y-3">
                    {currentSlideQ.options?.map((opt, i) => {
                      const isSelected = currentSlideAnswered === i;
                      const isCorrect  = i === currentSlideQ.correctIndex;
                      const revealed   = currentSlideAnswered !== undefined;
                      return (
                        <button key={i} type="button"
                          disabled={revealed}
                          onClick={() => setSlideQuizAnswers(p => ({
                            ...p,
                            [slideIndex]: { ...(p[slideIndex] || {}), [slideQuizIndex]: i },
                          }))}
                          className={`w-full text-left rounded-2xl px-5 py-4 text-base font-semibold border-2 transition-all ${
                            !revealed
                              ? "border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50 text-slate-700"
                              : isSelected && isCorrect
                              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                              : isSelected && !isCorrect
                              ? "border-red-400 bg-red-50 text-red-700"
                              : isCorrect
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-slate-100 bg-slate-50 text-slate-400"
                          }`}>
                          <span className="inline-flex h-6 w-6 rounded-lg bg-current/10 items-center justify-center text-xs mr-3 font-black opacity-60">
                            {String.fromCharCode(65 + i)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {currentSlideAnswered !== undefined && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={`mt-6 rounded-2xl p-5 ${currentSlideAnswered === currentSlideQ.correctIndex ? "bg-emerald-50 border border-emerald-200" : "bg-red-50 border border-red-200"}`}>
                      <p className={`font-black text-base mb-2 ${currentSlideAnswered === currentSlideQ.correctIndex ? "text-emerald-700" : "text-red-600"}`}>
                        {currentSlideAnswered === currentSlideQ.correctIndex ? "✓ Correct!" : "✗ Not quite"}
                      </p>
                      {currentSlideQ.explanation && (
                        <p className="text-sm text-slate-600 leading-relaxed">{currentSlideQ.explanation}</p>
                      )}
                    </motion.div>
                  )}
                </motion.div>
              )}

              {/* ── RESULTS ── */}
              {mode === "results" && (
                <motion.div key="results"
                  initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.25 }}>
                  <div className={`rounded-3xl p-8 mb-8 text-center ${pct >= 70 ? "bg-emerald-50" : "bg-amber-50"}`}>
                    <p className={`text-7xl font-black ${pct >= 70 ? "text-emerald-600" : "text-amber-500"}`}>{pct}%</p>
                    <p className="text-2xl font-black mt-2 text-slate-950">
                      {totalCorrect} / {totalPossible} correct
                    </p>
                    <p className={`mt-2 font-semibold ${pct >= 70 ? "text-emerald-600" : "text-amber-600"}`}>
                      {pct >= 90 ? "Outstanding! You have mastered this lesson." :
                       pct >= 70 ? "Great work! You are ready to move on." :
                       pct >= 50 ? "Good effort. Review the slides and try again." :
                       "Keep going — review the material and retake the quizzes."}
                    </p>
                  </div>
                  {slideData?.summary && (
                    <div className="mb-6 p-5 rounded-2xl bg-slate-50 border border-slate-100">
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Lesson Summary</p>
                      <p className="text-slate-700 leading-relaxed">{slideData.summary}</p>
                    </div>
                  )}
                  {/* Per-slide quiz breakdown */}
                  <div className="space-y-4">
                    {slides.map((s, si) => {
                      const quiz        = s.quiz || [];
                      const slideCorr   = quiz.filter((q, qi) => slideQuizAnswers[si]?.[qi] === q.correctIndex).length;
                      const slideTotal  = quiz.length;
                      const slidePct    = slideTotal > 0 ? Math.round((slideCorr / slideTotal) * 100) : 0;
                      return (
                        <div key={si} className={`rounded-2xl p-5 border ${slidePct >= 60 ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
                          <div className="flex items-center justify-between mb-3">
                            <p className="font-black text-slate-900 text-sm">Slide {si + 1}: {s.title}</p>
                            <span className={`text-xs font-bold px-2 py-1 rounded-xl ${slidePct >= 60 ? "bg-emerald-200 text-emerald-800" : "bg-red-200 text-red-800"}`}>
                              {slideCorr}/{slideTotal}
                            </span>
                          </div>
                          <div className="space-y-1.5">
                            {quiz.map((q, qi) => {
                              const ans     = slideQuizAnswers[si]?.[qi];
                              const correct = ans === q.correctIndex;
                              return (
                                <div key={qi} className="flex items-start gap-2 text-xs">
                                  <span className={`mt-0.5 shrink-0 font-bold ${correct ? "text-emerald-500" : "text-red-400"}`}>{correct ? "✓" : "✗"}</span>
                                  <span className="text-slate-600">{q.question.length > 80 ? q.question.slice(0, 80) + "…" : q.question}</span>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

            </AnimatePresence>
          </div>

          {/* ── Bottom navigation bar ──────────────────────────────── */}
          <div className="border-t border-slate-100 px-8 py-4 flex items-center gap-3 shrink-0">
            {mode === "slides" && (
              <>
                <Button variant="outline" className="rounded-2xl" disabled={slideIndex === 0}
                  onClick={() => setSlideIndex(s => s - 1)}>
                  <ChevronLeft size={16} />
                </Button>
                <div className="flex gap-1.5 flex-1 justify-center">
                  {slides.map((_, i) => (
                    <button key={i} type="button" onClick={() => setSlideIndex(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === slideIndex ? "w-8 bg-violet-500" : "w-2 bg-slate-200 hover:bg-slate-300"
                      }`} />
                  ))}
                </div>
                <Button className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white"
                  onClick={() => { setMode("slide-quiz"); setSlideQuizIndex(0); }}>
                  <ClipboardCheck size={14} className="mr-1.5" /> Quiz Slide {slideIndex + 1}
                </Button>
              </>
            )}

            {mode === "slide-quiz" && (
              <>
                <Button variant="outline" className="rounded-2xl"
                  onClick={() => setMode("slides")}>
                  <ChevronLeft size={16} className="mr-1" /> Slide
                </Button>
                <div className="flex gap-1.5 flex-1 justify-center">
                  {slideQuiz.map((_, i) => (
                    <button key={i} type="button" onClick={() => setSlideQuizIndex(i)}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        i === slideQuizIndex ? "w-8 bg-violet-500"
                        : slideQuizAnswers[slideIndex]?.[i] !== undefined
                          ? slideQuizAnswers[slideIndex][i] === slideQuiz[i]?.correctIndex
                            ? "w-2 bg-emerald-400" : "w-2 bg-red-400"
                          : "w-2 bg-slate-200"
                      }`} />
                  ))}
                </div>
                {slideQuizIndex < slideQuiz.length - 1 ? (
                  <Button className="rounded-2xl" disabled={currentSlideAnswered === undefined}
                    onClick={() => setSlideQuizIndex(q => q + 1)}>
                    Next Q <ChevronRight size={16} className="ml-1" />
                  </Button>
                ) : (
                  <Button disabled={currentSlideAnswered === undefined}
                    className={`rounded-2xl ${slideIndex < totalS - 1 ? "bg-violet-600 hover:bg-violet-700 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"}`}
                    onClick={() => {
                      if (slideIndex < totalS - 1) {
                        setSlideIndex(s => s + 1); setSlideQuizIndex(0); setMode("slides");
                      } else {
                        setMode("results");
                      }
                    }}>
                    {slideIndex < totalS - 1
                      ? <><ArrowRight size={16} className="mr-1.5" /> Next Slide</>
                      : <><Award size={16} className="mr-1.5" /> View Results</>}
                  </Button>
                )}
              </>
            )}

            {mode === "results" && (
              <div className="flex gap-3 flex-1 justify-end">
                {pct < 70 && (
                  <Button variant="outline" className="rounded-2xl"
                    onClick={() => { setSlideQuizAnswers({}); setSlideIndex(0); setSlideQuizIndex(0); setMode("slides"); }}>
                    Retake All Quizzes
                  </Button>
                )}
                <Button className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white" onClick={onComplete}>
                  {progress >= 88 ? <><Award size={16} className="mr-2" />Complete &amp; Earn Certificate</> : <>Complete Lesson <ArrowRight size={16} className="ml-2" /></>}
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* ════════════ AI TUTOR PANE ═══════════════════════════════════ */}
        <div className="w-72 xl:w-80 shrink-0 bg-slate-950 text-white rounded-[2rem] flex flex-col overflow-hidden hidden lg:flex">

          {/* Tutor header */}
          <div className="p-6 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-violet-600 grid place-items-center shrink-0">
                <Headphones size={20} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-black">AI Tutor</p>
                <p className="text-xs text-violet-300">
                  {mode === "slides"     ? `Slide ${slideIndex + 1} · AI Lecture` :
                   mode === "slide-quiz" ? `Slide ${slideIndex + 1} · Q${slideQuizIndex + 1}/5` :
                   "Lesson debrief"}
                </p>
              </div>
              {/* ElevenLabs speak button */}
              <button
                type="button"
                onClick={handleSpeak}
                disabled={speakLoading || !slideData}
                title={speaking ? "Stop narration" : "Listen to AI tutor"}
                className={`h-9 w-9 rounded-xl grid place-items-center transition shrink-0 ${
                  speaking
                    ? "bg-red-500/20 text-red-400 hover:bg-red-500/30"
                    : speakLoading
                    ? "bg-white/10 text-slate-500"
                    : "bg-white/10 text-violet-300 hover:bg-white/20 active:scale-95"
                }`}
              >
                {speakLoading
                  ? <Loader2 size={15} className="animate-spin" />
                  : speaking
                  ? <VolumeX size={15} />
                  : <Volume2 size={15} />}
              </button>
            </div>
          </div>

          {/* Tutor scrollable body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">

            {mode === "slides" && slide && (
              <>
                {/* Audio state indicator */}
                <div className="flex items-center gap-2 mb-1 h-6">
                  {speaking ? (
                    <div className="flex items-center gap-2">
                      <span className="flex gap-0.5 items-end h-4">
                        {[3, 5, 7, 5, 4, 6, 3].map((h, i) => (
                          <motion.span
                            key={i}
                            className="w-1 bg-violet-400 rounded-full inline-block"
                            animate={{ height: [h, h * 2.2, h] }}
                            transition={{ repeat: Infinity, duration: 0.45 + i * 0.08, ease: "easeInOut" }}
                            style={{ height: h }}
                          />
                        ))}
                      </span>
                      <span className="text-xs text-violet-300 font-bold tracking-wide">Teaching slide {slideIndex + 1}…</span>
                    </div>
                  ) : (
                    <span className="text-xs text-slate-600">Slide {slideIndex + 1} of {totalS} · press play to re-listen</span>
                  )}
                </div>

                {/* Full lecture script */}
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-sm text-slate-100 leading-relaxed">{slide.tutorScript || slide.tutorNote}</p>
                </div>

                {/* Key points reinforcement */}
                {slide.keyPoints?.length > 0 && (
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-xs font-bold text-violet-300 mb-3 uppercase tracking-wide">Key Points</p>
                    <ul className="space-y-2">
                      {slide.keyPoints.map((pt, i) => (
                        <motion.li
                          key={i}
                          initial={{ opacity: 0, x: -6 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.06 }}
                          className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed"
                        >
                          <span className="h-4 w-4 rounded-md bg-violet-700 text-violet-200 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">{i + 1}</span>
                          {pt}
                        </motion.li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Reflection question */}
                {slide.tutorQuestion && (
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wide flex items-center gap-1.5">
                      <Mic2 size={11} /> Reflect &amp; Respond
                    </p>
                    <p className="text-sm text-slate-200 leading-relaxed mb-3">{slide.tutorQuestion}</p>
                    <textarea
                      rows={4}
                      value={inputs[slideIndex] || ""}
                      onChange={e => setInputs(p => ({ ...p, [slideIndex]: e.target.value }))}
                      placeholder="Type your answer here…"
                      className="w-full rounded-xl bg-white/10 border border-white/20 text-sm text-white placeholder-slate-500 px-3 py-2 resize-none focus:outline-none focus:border-violet-400 transition"
                    />
                    {inputs[slideIndex]?.trim() && (
                      <p className="text-xs text-emerald-400 mt-1.5">✓ Response saved</p>
                    )}
                  </div>
                )}

                {/* Lesson objective */}
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-xs font-bold text-slate-400 mb-2 flex items-center gap-1.5">
                    <Target size={11} /> Lesson Objective
                  </p>
                  <p className="text-xs text-slate-300 leading-relaxed">{slideData?.learningObjective}</p>
                </div>
              </>
            )}

            {mode === "slide-quiz" && currentSlideQ && (
              <>
                <div className="rounded-2xl bg-white/10 p-4">
                  <p className="text-xs font-bold text-violet-300 mb-2 uppercase tracking-wide">Scenario Context</p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    This is a scenario-based question testing your understanding of <span className="text-violet-300 font-semibold">Slide {slideIndex + 1}: {slide?.title}</span>. Read the scenario carefully before selecting your answer.
                  </p>
                </div>
                {currentSlideAnswered !== undefined && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className={`rounded-2xl p-4 ${currentSlideAnswered === currentSlideQ.correctIndex ? "bg-emerald-900/50" : "bg-red-900/30"}`}>
                    <p className={`text-xs font-bold mb-2 ${currentSlideAnswered === currentSlideQ.correctIndex ? "text-emerald-300" : "text-red-300"}`}>
                      {currentSlideAnswered === currentSlideQ.correctIndex ? "✓ Correct!" : "✗ Review needed"}
                    </p>
                    <p className="text-sm text-slate-200 leading-relaxed">{currentSlideQ.explanation}</p>
                  </motion.div>
                )}
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-xs font-bold text-slate-400 mb-2">Slide {slideIndex + 1} quiz progress</p>
                  <div className="flex gap-1.5 mt-1.5">
                    {slideQuiz.map((q, qi) => {
                      const ans = slideQuizAnswers[slideIndex]?.[qi];
                      return (
                        <div key={qi} className={`h-2 flex-1 rounded-full ${
                          ans === undefined ? "bg-white/10"
                          : ans === q.correctIndex ? "bg-emerald-500" : "bg-red-500"
                        }`} />
                      );
                    })}
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {Object.keys(slideQuizAnswers[slideIndex] || {}).length} / 5 answered
                  </p>
                </div>
              </>
            )}

            {mode === "results" && (
              <>
                <div className={`rounded-2xl p-4 ${pct >= 70 ? "bg-emerald-900/40" : "bg-amber-900/40"}`}>
                  <p className={`text-xs font-bold mb-2 uppercase tracking-wide ${pct >= 70 ? "text-emerald-300" : "text-amber-300"}`}>
                    Tutor Feedback
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">
                    {pct >= 90
                      ? `Exceptional result! You scored ${pct}% across ${totalPossible} scenario questions, demonstrating strong mastery of "${slideData?.lessonTitle}".`
                      : pct >= 70
                      ? `Good work on "${slideData?.lessonTitle}". You scored ${pct}% overall. Review any slides where you lost marks before moving on.`
                      : `You scored ${pct}% on "${slideData?.lessonTitle}". Revisit the slides and retake the quizzes — the scenarios will make more sense after a second reading.`}
                  </p>
                </div>
                {Object.keys(inputs).length > 0 && (
                  <div className="rounded-2xl bg-white/5 p-4">
                    <p className="text-xs font-bold text-slate-400 mb-2">Your Reflections</p>
                    <p className="text-xs text-slate-400">{Object.keys(inputs).length} reflection{Object.keys(inputs).length > 1 ? "s" : ""} recorded</p>
                  </div>
                )}
                <div className="rounded-2xl bg-white/5 p-4">
                  <p className="text-xs font-bold text-slate-400 mb-2 uppercase tracking-wide">Per-Slide Scores</p>
                  <div className="space-y-2">
                    {slides.map((s, si) => {
                      const quiz      = s.quiz || [];
                      const correct   = quiz.filter((q, qi) => slideQuizAnswers[si]?.[qi] === q.correctIndex).length;
                      const slidePct  = quiz.length > 0 ? Math.round((correct / quiz.length) * 100) : 0;
                      return (
                        <div key={si} className="flex items-center gap-2 text-xs">
                          <span className={slidePct >= 60 ? "text-emerald-400" : "text-red-400"}>
                            {slidePct >= 60 ? "✓" : "✗"}
                          </span>
                          <span className="text-slate-400 flex-1 truncate">S{si + 1}: {s.title?.slice(0, 30)}</span>
                          <span className={`font-bold shrink-0 ${slidePct >= 60 ? "text-emerald-400" : "text-red-400"}`}>{correct}/{quiz.length}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer stats */}
          <div className="p-5 border-t border-white/10 grid grid-cols-3 gap-2 text-center text-xs text-slate-400 shrink-0">
            <div className="bg-white/5 rounded-xl p-2.5">
              <p className="font-black text-white text-base">{course.modules}</p>
              <p>Modules</p>
            </div>
            <div className="bg-white/5 rounded-xl p-2.5">
              <p className="font-black text-white text-base">{totalLessons}</p>
              <p>Lessons</p>
            </div>
            <div className="bg-white/5 rounded-xl p-2.5">
              <p className="font-black text-white text-base">{progress}%</p>
              <p>Done</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Course Final Test ────────────────────────────────────────────────────────
function CourseTest({ course, enrollment, onBack, onPass }) {
  const [testData,   setTestData]   = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [genError,   setGenError]   = useState(null);
  const [answers,    setAnswers]    = useState({});   // qIndex → optionIndex
  const [submitted,  setSubmitted]  = useState(false);
  const [currentQ,   setCurrentQ]   = useState(0);

  useEffect(() => {
    setLoading(true);
    getCourseContent(course.id, "test", null)
      .then(stored => {
        if (stored?.content) { setTestData(stored.content); setLoading(false); return; }
        return generateCourseTest({
          courseTitle:    course.title,
          courseOverview: course.overview || course.title,
          level:          course.level   || "Certificate",
          syllabus:       course.syllabus || "",
        }).then(async data => {
          await saveCourseContent(course.id, "test", null, data);
          setTestData(data);
        });
      })
      .catch(err => setGenError(err.message))
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line

  const questions = testData?.questions || [];
  const totalQ    = questions.length;
  const q         = questions[currentQ];
  const answered  = answers[currentQ];
  const score     = Object.entries(answers).filter(([qi, ans]) => questions[+qi]?.correctIndex === +ans).length;
  const pct       = totalQ > 0 ? Math.round((score / totalQ) * 100) : 0;
  const passMark  = testData?.passMark ?? 60;
  const passed    = pct >= passMark;

  // ── Generating / error ─────────────────────────────────────────────────────
  if (loading) return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ minHeight: 520 }}>
      <Loader2 size={44} className="animate-spin text-violet-400" />
      <p className="font-bold text-lg text-slate-700">Loading final examination…</p>
    </div>
  );
  if (genError) return (
    <div className="flex flex-col items-center justify-center gap-4" style={{ minHeight: 520 }}>
      <p className="font-bold text-red-500">Could not load test: {genError}</p>
      <Button className="rounded-2xl" onClick={onBack}>Back to Dashboard</Button>
    </div>
  );
  if (!testData) return null;

  // ── Results view ────────────────────────────────────────────────────────────
  if (submitted) return (
    <div className="flex flex-col gap-4" style={{ minHeight: "calc(100vh - 96px)" }}>
      {/* Top bar */}
      <div className="flex items-center gap-3 shrink-0">
        <Button variant="outline" className="rounded-2xl" onClick={onBack}>
          <ChevronLeft size={16} className="mr-1" /> Dashboard
        </Button>
        <div className="flex-1">
          <p className="text-xs text-slate-400">{course.title} · Final Examination</p>
          <p className="font-black text-base leading-tight">{testData.testTitle}</p>
        </div>
      </div>

      {/* Score card */}
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <Card className={`rounded-3xl border-2 ${passed ? "border-emerald-300 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
          <CardContent className="p-8 text-center">
            <p className={`text-8xl font-black ${passed ? "text-emerald-600" : "text-red-500"}`}>{pct}%</p>
            <p className="text-2xl font-black mt-2 text-slate-950">{score} / {totalQ} correct</p>
            <p className={`mt-2 font-semibold text-lg ${passed ? "text-emerald-700" : "text-red-600"}`}>
              {passed ? "🎓 Congratulations — You have passed!" : `You need ${passMark}% to pass. Keep studying and try again.`}
            </p>
            {passed && (
              <Button className="mt-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-lg px-8 py-3"
                onClick={() => onPass(pct >= 90 ? "Distinction" : pct >= 75 ? "Merit" : "Pass")}>
                <Award size={20} className="mr-2" /> Claim Your Certificate
              </Button>
            )}
            {!passed && (
              <div className="flex gap-3 justify-center mt-6">
                <Button variant="outline" className="rounded-2xl" onClick={() => { setAnswers({}); setCurrentQ(0); setSubmitted(false); }}>
                  Retake Exam
                </Button>
                <Button variant="outline" className="rounded-2xl" onClick={onBack}>Back to Lessons</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Per-question breakdown */}
      <Card className="rounded-3xl flex-1">
        <CardContent className="p-6">
          <p className="font-black mb-4">Question Breakdown</p>
          <div className="space-y-3">
            {questions.map((question, qi) => {
              const ans = answers[qi];
              const correct = ans === question.correctIndex;
              return (
                <div key={qi} className={`rounded-2xl p-4 border ${correct ? "border-emerald-200 bg-emerald-50" : "border-red-200 bg-red-50"}`}>
                  <div className="flex items-start gap-3">
                    <span className={`text-lg shrink-0 mt-0.5 ${correct ? "text-emerald-500" : "text-red-400"}`}>{correct ? "✓" : "✗"}</span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-400 mb-1">{question.topic}</p>
                      <p className="font-bold text-sm text-slate-900">{question.question}</p>
                      {!correct && (
                        <p className="text-xs text-red-600 mt-1">
                          Your answer: {question.options[ans] ?? "Not answered"} &nbsp;·&nbsp;
                          Correct: {question.options[question.correctIndex]}
                        </p>
                      )}
                      {question.explanation && (
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{question.explanation}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  // ── Question view ────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col gap-4" style={{ minHeight: "calc(100vh - 96px)" }}>
      {/* Top bar */}
      <div className="flex items-center gap-3 flex-wrap shrink-0">
        <Button variant="outline" className="rounded-2xl shrink-0" onClick={onBack}>
          <ChevronLeft size={16} className="mr-1" /> Dashboard
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-slate-400 truncate">{course.title} · Final Examination</p>
          <p className="font-black text-base truncate leading-tight">{testData.testTitle}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-sm font-bold text-violet-600">{Object.keys(answers).length} / {totalQ} answered</span>
        </div>
      </div>

      {/* Progress strip */}
      <div className="flex gap-1 flex-wrap shrink-0">
        {questions.map((_, i) => (
          <button key={i} type="button" onClick={() => setCurrentQ(i)}
            className={`h-7 min-w-[28px] px-1.5 rounded-lg text-xs font-bold transition ${
              i === currentQ
                ? "bg-violet-600 text-white"
                : answers[i] !== undefined
                  ? answers[i] === questions[i].correctIndex ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"
                  : "bg-slate-100 text-slate-400 hover:bg-slate-200"
            }`}>
            {i + 1}
          </button>
        ))}
      </div>

      {/* Main flex area */}
      <div className="flex-1 flex gap-4 min-h-0" style={{ minHeight: 500 }}>

        {/* Question pane */}
        <div className="flex-1 bg-white rounded-[2rem] flex flex-col border border-slate-100 shadow-sm overflow-hidden">
          <div className="px-8 pt-6 pb-3 border-b border-slate-50 shrink-0 flex items-center justify-between">
            <span className="text-xs font-bold text-violet-500 uppercase tracking-widest">
              Question {currentQ + 1} of {totalQ}
            </span>
            {q?.topic && <span className="text-xs text-slate-400">{q.topic}</span>}
          </div>

          <div className="flex-1 overflow-y-auto px-8 lg:px-12 py-8">
            <AnimatePresence mode="wait">
              {q && (
                <motion.div key={currentQ}
                  initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}>
                  <h3 className="text-2xl lg:text-3xl font-black text-slate-950 leading-snug">{q.question}</h3>
                  <div className="mt-8 space-y-3">
                    {q.options?.map((opt, i) => {
                      const isSelected = answered === i;
                      const isCorrect  = i === q.correctIndex;
                      const revealed   = answered !== undefined;
                      return (
                        <button key={i} type="button"
                          disabled={revealed}
                          onClick={() => setAnswers(p => ({ ...p, [currentQ]: i }))}
                          className={`w-full text-left rounded-2xl px-5 py-4 text-base font-semibold border-2 transition-all ${
                            !revealed
                              ? "border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50 text-slate-700"
                              : isSelected && isCorrect
                              ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                              : isSelected && !isCorrect
                              ? "border-red-400 bg-red-50 text-red-700"
                              : isCorrect
                              ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                              : "border-slate-100 bg-slate-50 text-slate-400"
                          }`}>
                          <span className="inline-flex h-6 w-6 rounded-lg bg-current/10 items-center justify-center text-xs mr-3 font-black opacity-60">
                            {String.fromCharCode(65 + i)}
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {answered !== undefined && q.explanation && (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className={`mt-6 rounded-2xl p-5 border ${answered === q.correctIndex ? "bg-emerald-50 border-emerald-200" : "bg-red-50 border-red-200"}`}>
                      <p className={`font-black text-sm mb-1.5 ${answered === q.correctIndex ? "text-emerald-700" : "text-red-600"}`}>
                        {answered === q.correctIndex ? "✓ Correct" : "✗ Incorrect"}
                      </p>
                      <p className="text-sm text-slate-600 leading-relaxed">{q.explanation}</p>
                    </motion.div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Bottom nav */}
          <div className="border-t border-slate-100 px-8 py-4 flex items-center gap-3 shrink-0">
            <Button variant="outline" className="rounded-2xl" disabled={currentQ === 0} onClick={() => setCurrentQ(q => q - 1)}>
              <ChevronLeft size={16} />
            </Button>
            <div className="flex gap-1.5 flex-1 justify-center">
              {questions.map((_, i) => (
                <button key={i} type="button" onClick={() => setCurrentQ(i)}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    i === currentQ ? "w-8 bg-violet-500"
                    : answers[i] !== undefined
                      ? answers[i] === questions[i]?.correctIndex ? "w-2 bg-emerald-400" : "w-2 bg-red-400"
                      : "w-2 bg-slate-200"
                  }`} />
              ))}
            </div>
            {currentQ < totalQ - 1 ? (
              <Button className="rounded-2xl" disabled={answered === undefined} onClick={() => setCurrentQ(q => q + 1)}>
                Next <ChevronRight size={16} className="ml-1" />
              </Button>
            ) : (
              <Button className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white"
                disabled={Object.keys(answers).length < totalQ}
                onClick={() => setSubmitted(true)}>
                Submit Exam <ArrowRight size={16} className="ml-2" />
              </Button>
            )}
          </div>
        </div>

        {/* Exam info sidebar */}
        <div className="w-64 shrink-0 bg-slate-950 text-white rounded-[2rem] flex flex-col overflow-hidden hidden lg:flex">
          <div className="p-6 border-b border-white/10 shrink-0">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-violet-600 grid place-items-center shrink-0">
                <FileText size={18} />
              </div>
              <div>
                <p className="font-black text-sm">Final Exam</p>
                <p className="text-xs text-violet-300">{course.level}</p>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            <div className="rounded-2xl bg-white/10 p-4">
              <p className="text-xs font-bold text-violet-300 mb-2 uppercase tracking-wide">Instructions</p>
              <p className="text-xs text-slate-300 leading-relaxed">{testData.instructions}</p>
            </div>
            <div className="rounded-2xl bg-white/5 p-4 grid grid-cols-2 gap-3 text-center">
              <div>
                <p className="text-2xl font-black text-white">{totalQ}</p>
                <p className="text-xs text-slate-400">Questions</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{passMark}%</p>
                <p className="text-xs text-slate-400">Pass Mark</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{testData.timeLimit ?? 60}</p>
                <p className="text-xs text-slate-400">Minutes</p>
              </div>
              <div>
                <p className="text-2xl font-black text-white">{Object.keys(answers).length}</p>
                <p className="text-xs text-slate-400">Answered</p>
              </div>
            </div>
            {/* Per-question progress */}
            <div className="rounded-2xl bg-white/5 p-4">
              <p className="text-xs font-bold text-slate-400 mb-3 uppercase tracking-wide">Progress</p>
              <div className="space-y-1">
                {questions.map((_, i) => (
                  <div key={i} className={`h-1.5 rounded-full ${
                    answers[i] !== undefined
                      ? answers[i] === questions[i].correctIndex ? "bg-emerald-400" : "bg-red-400"
                      : "bg-white/10"
                  }`} />
                ))}
              </div>
              <p className="text-xs text-slate-400 mt-2">{Object.keys(answers).length} of {totalQ} answered</p>
            </div>
          </div>
          <div className="p-5 border-t border-white/10 shrink-0">
            <Button
              className="w-full rounded-2xl bg-violet-600 hover:bg-violet-700"
              disabled={Object.keys(answers).length < totalQ}
              onClick={() => setSubmitted(true)}>
              Submit Exam
            </Button>
            {Object.keys(answers).length < totalQ && (
              <p className="text-xs text-slate-500 text-center mt-2">
                Answer all {totalQ} questions to submit
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Active student session ───────────────────────────────────────────────────
const StudentContext = React.createContext({ studentId: null, student: null, logout: () => {} });

// Demo credentials shown on the login screen
const DEMO_HINTS = [
  { email: "abena@example.com",  password: "password123", name: "Abena Mensah" },
  { email: "kofi@example.com",   password: "password123", name: "Kofi Asante" },
  { email: "efua@example.com",   password: "password123", name: "Efua Darko" },
];

function StudentLogin({ onLogin, onExit }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw]   = useState(false);
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [hint,     setHint]     = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (!email.trim() || !password.trim()) { setError("Please enter your email and password."); return; }
    setLoading(true);
    try {
      const student = await db.students.where("email").equalsIgnoreCase(email.trim()).first();
      if (!student) { setError("No account found with that email address."); return; }
      if (student.status === "Suspended") { setError("Your account has been suspended. Please contact the administrator."); return; }
      // Simple demo password check — all seeded accounts use "password123"
      if (password !== "password123") { setError("Incorrect password. (Demo: use \"password123\")"); return; }
      onLogin(student);
    } catch (err) {
      setError("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(cred) {
    setEmail(cred.email);
    setPassword(cred.password);
    setHint(null);
    setError("");
  }

  return (
    <div className="min-h-[calc(100vh-56px)] grid lg:grid-cols-[1fr_480px]">
      {/* Left – branded panel */}
      <div className="hidden lg:flex flex-col justify-between bg-gradient-to-br from-blue-950 via-violet-950 to-blue-900 text-white p-12">
        <div>
          <div className="flex items-center gap-3 mb-12">
            <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-blue-400 to-violet-500 text-white grid place-items-center font-black text-sm shadow-lg shadow-blue-500/40">DL</div>
            <div>
              <p className="font-black text-white">DasLearn</p>
              <p className="text-[11px] text-blue-300">Virtual University</p>
            </div>
          </div>
          <h2 className="text-4xl font-black leading-tight mb-5">
            Welcome back.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-300 to-violet-300">Keep learning.</span>
          </h2>
          <p className="text-blue-200/70 text-lg leading-relaxed max-w-sm">
            Access your courses, track your progress, and earn verified certificates — all in one place.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: BookOpen,     label: "AI Slide Lessons",     desc: "Structured learning, no videos" },
            { icon: Headphones,  label: "Audio Tutor",           desc: "ElevenLabs voice narration" },
            { icon: Award,       label: "Certificates",          desc: "Institution-grade PDFs" },
            { icon: CheckCircle2,label: "Smart Quizzes",         desc: "Per-slide assessments" },
          ].map(f => {
            const Icon = f.icon;
            return (
              <div key={f.label} className="rounded-2xl bg-white/8 border border-white/10 p-4">
                <Icon size={18} className="text-blue-300 mb-2" />
                <p className="text-sm font-bold text-white leading-tight">{f.label}</p>
                <p className="text-[11px] text-blue-300/60 mt-0.5">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right – login form */}
      <div className="flex items-center justify-center p-6 bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          {/* Mobile brand header */}
          <div className="lg:hidden text-center mb-8">
            <div className="h-16 w-16 rounded-[1.5rem] bg-gradient-to-br from-blue-600 to-violet-700 text-white grid place-items-center mx-auto mb-4 shadow-lg shadow-blue-500/20">
              <GraduationCap size={30} />
            </div>
            <h2 className="text-2xl font-black">DasLearn</h2>
            <p className="text-slate-500 text-sm mt-1">Student Portal</p>
          </div>

          <div className="hidden lg:block mb-8">
            <h3 className="text-2xl font-black text-slate-900">Sign in</h3>
            <p className="text-slate-500 text-sm mt-1">Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Email Address</label>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-3 focus:ring-blue-100 transition"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700">Password</label>
              </div>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-2xl border-2 border-slate-200 bg-slate-50 px-4 py-3 pr-12 text-sm outline-none focus:border-blue-400 focus:bg-white focus:ring-3 focus:ring-blue-100 transition"
                />
                <button type="button" tabIndex={-1}
                  onClick={() => setShowPw(v => !v)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition">
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Error */}
            <AnimatePresence>
              {error && (
                <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  className="rounded-2xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700 font-medium">
                  {error}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Submit */}
            <Button type="submit" disabled={loading}
              className="w-full h-12 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-700 hover:to-violet-700 text-white font-bold text-sm shadow-md shadow-blue-500/25 disabled:opacity-60 mt-1">
              {loading
                ? <><Loader2 size={16} className="animate-spin mr-2" /> Signing in…</>
                : <><Lock size={15} className="mr-2" /> Sign In</>}
            </Button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-100" />
            <span className="text-xs text-slate-400 font-semibold">Demo Accounts</span>
            <div className="flex-1 h-px bg-slate-100" />
          </div>

          {/* Demo credential hints */}
          <div className="space-y-2">
            {DEMO_HINTS.map(cred => (
              <button key={cred.email} type="button"
                onClick={() => fillDemo(cred)}
                className="w-full flex items-center justify-between rounded-2xl bg-slate-50 hover:bg-blue-50 hover:border-blue-200 border border-slate-200 px-4 py-3 transition group">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 text-white grid place-items-center text-xs font-black shrink-0">
                    {cred.name.charAt(0)}
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold text-slate-800 group-hover:text-blue-700">{cred.name}</p>
                    <p className="text-xs text-slate-400">{cred.email}</p>
                  </div>
                </div>
                <span className="text-xs bg-white border border-slate-200 rounded-xl px-2.5 py-1 font-semibold text-slate-500 group-hover:border-blue-200 group-hover:text-blue-600 transition">Use →</span>
              </button>
            ))}
          </div>

          <p className="text-center text-xs text-slate-300 mt-6">
            DasLearn Virtual University · Student Portal
          </p>
        </motion.div>
      </div>
    </div>
  );
}

function downloadCertificate(cert, course, studentName = "Student") {
  const html = `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>Certificate — ${course?.title ?? "Course"}</title>
<style>
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Inter:wght@400;600;700&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:#fff;font-family:'Inter',sans-serif;}
  @page{size:A4 landscape;margin:0;}
  .cert{width:297mm;height:210mm;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:linear-gradient(135deg,#0f0500 0%,#3b1500 45%,#0f0a00 100%);color:#fff;padding:44px;position:relative;}
  .border1{position:absolute;inset:14px;border:2.5px solid rgba(251,191,36,.45);border-radius:10px;pointer-events:none;}
  .border2{position:absolute;inset:22px;border:1px solid rgba(251,191,36,.18);border-radius:8px;pointer-events:none;}
  .corner{position:absolute;width:32px;height:32px;border-color:rgba(251,191,36,.7);}
  .tl{top:10px;left:10px;border-top:3px solid;border-left:3px solid;}
  .tr{top:10px;right:10px;border-top:3px solid;border-right:3px solid;}
  .bl{bottom:10px;left:10px;border-bottom:3px solid;border-left:3px solid;}
  .br{bottom:10px;right:10px;border-bottom:3px solid;border-right:3px solid;}
  .star-row{font-size:13px;letter-spacing:5px;color:#f59e0b;margin-bottom:14px;}
  .uni{font-size:11px;letter-spacing:4px;text-transform:uppercase;color:rgba(251,191,36,.7);margin-bottom:10px;font-weight:600;}
  .cert-title{font-family:'Playfair Display',serif;font-size:44px;font-weight:900;letter-spacing:3px;color:#fef3c7;text-transform:uppercase;margin-bottom:6px;}
  .cert-sub{font-size:11px;letter-spacing:4px;text-transform:uppercase;color:rgba(251,191,36,.55);margin-bottom:26px;}
  .presented{font-size:14px;color:rgba(255,255,255,.55);margin-bottom:6px;}
  .student{font-family:'Playfair Display',serif;font-size:54px;font-weight:700;font-style:italic;color:#fef3c7;border-bottom:2px solid rgba(251,191,36,.35);padding-bottom:10px;margin-bottom:10px;}
  .completed{font-size:13px;color:rgba(255,255,255,.55);margin-bottom:6px;}
  .course{font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:#fff;max-width:580px;line-height:1.3;margin-bottom:26px;}
  .meta{display:flex;gap:50px;align-items:center;justify-content:center;}
  .meta-item{text-align:center;}
  .meta-label{font-size:10px;letter-spacing:2.5px;text-transform:uppercase;color:rgba(251,191,36,.55);margin-bottom:5px;}
  .meta-value{font-size:16px;font-weight:700;color:#fef3c7;}
  .divider{width:1px;height:36px;background:rgba(251,191,36,.25);}
  .sig-line{width:160px;height:1px;background:rgba(251,191,36,.4);margin:10px auto 4px;}
  .sig-name{font-size:11px;color:rgba(255,255,255,.5);}
  .code{font-size:10px;color:rgba(251,191,36,.35);font-family:monospace;margin-top:18px;letter-spacing:2px;}
  @media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact;}}
</style></head>
<body><div class="cert">
  <div class="border1"></div><div class="border2"></div>
  <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
  <div class="star-row">✦ ✦ ✦</div>
  <div class="uni">DasLearn Virtual University</div>
  <div class="cert-title">Certificate</div>
  <div class="cert-sub">of completion</div>
  <div class="presented">This is to proudly certify that</div>
  <div class="student">${studentName}</div>
  <div class="completed">has successfully completed</div>
  <div class="course">${course?.title ?? "Course"}</div>
  <div class="meta">
    <div class="meta-item"><div class="meta-label">Grade</div><div class="meta-value">${cert.grade}</div></div>
    <div class="divider"></div>
    <div class="meta-item"><div class="meta-label">Date Issued</div><div class="meta-value">${new Date(cert.issuedAt).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"})}</div></div>
    <div class="divider"></div>
    <div class="meta-item"><div class="meta-label">Level</div><div class="meta-value">${course?.level ?? "Certificate"}</div></div>
    <div class="divider"></div>
    <div class="meta-item"><div class="meta-label">Modules</div><div class="meta-value">${course?.modules ?? "—"}</div></div>
  </div>
  <div class="sig-line"></div>
  <div class="sig-name">Director of Academic Studies · DasLearn Virtual Uni</div>
  <div class="code">${cert.certificateCode}</div>
</div>
<script>window.onload=function(){window.print();}</script>
</body></html>`;
  const blob = new Blob([html], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const win = window.open(url, "_blank");
  if (win) setTimeout(() => URL.revokeObjectURL(url), 8000);
}

function StudentDashboard({ onExit }) {
  const { studentId, student, logout } = React.useContext(StudentContext);
  const enrollments  = useEnrollmentsByStudent(studentId);
  const allCourses   = useCourses();
  const certificates = useCertificates();
  const [tab,          setTab]          = useState("overview");
  const [activeLesson, setActiveLesson] = useState(null);
  const [testCourse,   setTestCourse]   = useState(null);
  const [enrolling,    setEnrolling]    = useState(null);
  const lessonCache = useRef({});

  const myCerts = certificates.filter(c => c.studentId === studentId);
  const myEnrollments = enrollments.map(enr => ({
    enrollment: enr,
    course: allCourses.find(c => c.id === enr.courseId),
  })).filter(e => e.course);

  const availableCourses = allCourses.filter(
    c => c.status === "Published" && !enrollments.find(e => e.courseId === c.id)
  );

  const completed  = myEnrollments.filter(e => e.enrollment.status === "Completed").length;
  const inProgress = myEnrollments.filter(e => e.enrollment.status === "Active" && e.enrollment.progress > 0).length;
  const avgProgress = myEnrollments.length > 0
    ? Math.round(myEnrollments.reduce((s, e) => s + (e.enrollment.progress || 0), 0) / myEnrollments.length)
    : 0;
  const continueItem = [...myEnrollments]
    .filter(e => e.enrollment.status === "Active")
    .sort((a, b) => (b.enrollment.progress || 0) - (a.enrollment.progress || 0))[0];

  async function handleEnrol(courseId) {
    setEnrolling(courseId);
    await enroll(studentId, courseId);
    setEnrolling(null);
  }

  async function completeLessonAndAdvance() {
    const { enrollment, course } = activeLesson;
    const next = Math.min(100, (enrollment.progress || 0) + 12);
    await updateEnrollmentProgress(enrollment.id, next);
    if (next >= 100) {
      await issueCertificate(studentId, enrollment.courseId, "Merit");
      setActiveLesson(null);
      return;
    }
    setActiveLesson(prev => ({ ...prev, enrollment: { ...prev.enrollment, progress: next } }));
  }

  if (activeLesson) return (
    <LessonPlayer
      activeLesson={activeLesson}
      onBack={() => setActiveLesson(null)}
      onComplete={completeLessonAndAdvance}
      lessonCache={lessonCache}
    />
  );

  if (testCourse) return (
    <CourseTest
      course={testCourse.course}
      enrollment={testCourse.enrollment}
      onBack={() => setTestCourse(null)}
      onPass={async (grade) => {
        await issueCertificate(studentId, testCourse.course.id, grade);
        await updateEnrollmentProgress(testCourse.enrollment.id, 100);
        setTestCourse(null);
      }}
    />
  );

  const navTabs = [
    { id: "overview",  label: "Overview",      icon: LayoutDashboard },
    { id: "courses",   label: "My Courses",    icon: BookOpen },
    { id: "grades",    label: "Grades",        icon: BarChart3 },
    { id: "discover",  label: "Discover",      icon: Search },
    { id: "certs",     label: "Certificates",  icon: Award },
  ];

  return (
    <div className="space-y-6">

      {/* ── Student Portal Header ─────────────────────────────────────── */}
      <div className="rounded-[2rem] overflow-hidden bg-gradient-to-br from-blue-950 via-violet-950 to-blue-900 text-white px-8 py-7">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="h-14 w-14 rounded-[1.1rem] bg-gradient-to-br from-white/20 to-white/10 border border-white/20 text-white text-xl font-black grid place-items-center shrink-0 shadow-inner">
              {(student?.name ?? "S").charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-blue-300">DasLearn Virtual University</span>
              </div>
              <h2 className="text-2xl font-black leading-tight">{student?.name ?? "Student"}</h2>
              <p className="text-blue-400/80 text-xs mt-0.5 font-medium">Student ID #{studentId}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {[
              { label: "Enrolled",     value: myEnrollments.length, color: "text-blue-300" },
              { label: "In Progress",  value: inProgress,           color: "text-violet-300" },
              { label: "Completed",    value: completed,            color: "text-emerald-300" },
              { label: "Certificates", value: myCerts.length,       color: "text-amber-300" },
            ].map(s => (
              <div key={s.label} className="text-center bg-white/8 backdrop-blur rounded-2xl px-4 py-3 min-w-[68px] border border-white/10">
                <p className={`text-xl font-black ${s.color}`}>{s.value}</p>
                <p className="text-[10px] text-white/40 mt-0.5 leading-tight">{s.label}</p>
              </div>
            ))}
            <button type="button" onClick={logout}
              className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-sm font-bold transition border border-white/10 ml-1">
              <LogOut size={14} /> Sign Out
            </button>
          </div>
        </div>
      </div>

      {/* ── Tab nav ──────────────────────────────────────────────────── */}
      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {navTabs.map(t => {
          const Icon = t.icon;
          return (
            <button key={t.id} type="button" onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all ${
                tab === t.id
                  ? "bg-slate-950 text-white shadow-sm"
                  : "bg-white text-slate-500 hover:bg-slate-50 border border-slate-200"
              }`}>
              <Icon size={13} />
              {t.label}
              {t.id === "discover" && availableCourses.length > 0 && (
                <span className="h-5 w-5 rounded-full bg-violet-500 text-white text-[10px] font-black grid place-items-center">{availableCourses.length}</span>
              )}
              {t.id === "certs" && myCerts.length > 0 && (
                <span className="h-5 w-5 rounded-full bg-amber-500 text-white text-[10px] font-black grid place-items-center">{myCerts.length}</span>
              )}
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">

        {/* ══════════ OVERVIEW ═══════════════════════════════════════════ */}
        {tab === "overview" && (
          <motion.div key="overview" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">

            {/* Quick stats */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Enrolled Courses", value: myEnrollments.length,  icon: BookOpen,    grad: "from-blue-500 to-blue-600" },
                { label: "In Progress",      value: inProgress,            icon: Play,        grad: "from-violet-500 to-violet-600" },
                { label: "Completed",        value: completed,             icon: CheckCircle2,grad: "from-emerald-500 to-emerald-600" },
                { label: "Avg Progress",     value: `${avgProgress}%`,     icon: TrendingUp,  grad: "from-amber-500 to-orange-500" },
              ].map((s, i) => {
                const Icon = s.icon;
                return (
                  <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                    <Card className="rounded-3xl overflow-hidden border-0 shadow-sm">
                      <CardContent className="p-0">
                        <div className={`h-1.5 bg-gradient-to-r ${s.grad}`} />
                        <div className="p-5 flex items-center gap-3">
                          <div className={`h-10 w-10 rounded-2xl bg-gradient-to-br ${s.grad} text-white grid place-items-center shrink-0`}>
                            <Icon size={18} />
                          </div>
                          <div>
                            <p className="text-2xl font-black">{s.value}</p>
                            <p className="text-xs text-slate-500">{s.label}</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Continue Learning banner */}
            {continueItem ? (
              <Card className="rounded-3xl overflow-hidden border-0 shadow-sm bg-gradient-to-br from-slate-950 to-slate-800 text-white">
                <CardContent className="p-7 flex flex-col sm:flex-row items-start sm:items-center gap-6">
                  <div className="flex-1 min-w-0">
                    <p className="text-blue-400 text-xs font-bold uppercase tracking-widest mb-2 flex items-center gap-2">
                      <Play size={11} /> Continue Learning
                    </p>
                    <h3 className="text-2xl font-black truncate">{continueItem.course.title}</h3>
                    <p className="text-slate-400 text-sm mt-1">{continueItem.course.level} · {continueItem.course.modules} modules · {continueItem.course.lessons} lessons</p>
                    <div className="mt-4">
                      <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                        <span>Progress</span>
                        <span className="font-bold text-white">{continueItem.enrollment.progress}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10">
                        <motion.div className="h-2 rounded-full bg-gradient-to-r from-blue-400 to-violet-400"
                          initial={{ width: 0 }} animate={{ width: `${continueItem.enrollment.progress}%` }} transition={{ duration: 0.8, ease: "easeOut" }} />
                      </div>
                    </div>
                  </div>
                  <Button className="rounded-2xl bg-white text-slate-950 hover:bg-slate-100 h-12 px-7 font-bold shrink-0"
                    onClick={() => setActiveLesson({ enrollment: continueItem.enrollment, course: continueItem.course })}>
                    <Play size={15} className="mr-2" /> Continue Lesson
                  </Button>
                </CardContent>
              </Card>
            ) : myEnrollments.length === 0 && (
              <Card className="rounded-3xl border-dashed border-2 border-slate-200">
                <CardContent className="p-12 text-center">
                  <div className="h-20 w-20 rounded-3xl bg-blue-100 text-blue-500 grid place-items-center mx-auto mb-5">
                    <GraduationCap size={36} />
                  </div>
                  <h3 className="text-2xl font-black mb-2">Start Your Learning Journey</h3>
                  <p className="text-slate-500 mb-5 max-w-sm mx-auto">Enrol in your first course and get access to AI-powered lessons, quizzes, and certificates.</p>
                  <Button className="rounded-2xl bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setTab("discover")}>
                    <Search size={15} className="mr-2" /> Browse Courses
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Enrolled course mini-grid */}
            {myEnrollments.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-xl">Your Courses</h3>
                  <button type="button" className="text-sm text-blue-600 font-bold hover:underline" onClick={() => setTab("courses")}>View all →</button>
                </div>
                <div className="grid lg:grid-cols-3 gap-4">
                  {myEnrollments.slice(0, 3).map(({ enrollment, course }, i) => (
                    <motion.div key={enrollment.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <Card className="rounded-3xl hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => setActiveLesson({ enrollment, course })}>
                        <CardContent className="p-5">
                          <div className="flex items-center justify-between mb-3">
                            <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${enrollment.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                              {enrollment.status}
                            </span>
                            <span className="text-xs text-slate-400">{course.level}</span>
                          </div>
                          <h4 className="font-black text-base leading-snug mb-4 line-clamp-2">{course.title}</h4>
                          <div className="h-1.5 rounded-full bg-slate-100 mb-1.5">
                            <div className="h-1.5 rounded-full bg-gradient-to-r from-blue-500 to-violet-500 transition-all" style={{ width: `${enrollment.progress}%` }} />
                          </div>
                          <p className="text-xs text-right text-slate-500 font-semibold">{enrollment.progress}% complete</p>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent certs preview */}
            {myCerts.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-black text-xl">Recent Certificates</h3>
                  <button type="button" className="text-sm text-amber-600 font-bold hover:underline" onClick={() => setTab("certs")}>View all →</button>
                </div>
                <div className="grid lg:grid-cols-2 gap-4">
                  {myCerts.slice(0, 2).map(cert => {
                    const course = allCourses.find(c => c.id === cert.courseId);
                    return (
                      <Card key={cert.id} className="rounded-3xl border-amber-200 bg-gradient-to-br from-amber-50 to-white">
                        <CardContent className="p-5 flex items-center gap-4">
                          <div className="h-12 w-12 rounded-2xl bg-amber-500 text-white grid place-items-center shrink-0"><Award size={22} /></div>
                          <div className="flex-1 min-w-0">
                            <p className="font-black truncate">{course?.title ?? "Course"}</p>
                            <p className="text-xs text-amber-700 font-semibold mt-0.5">{cert.grade} · {new Date(cert.issuedAt).toLocaleDateString()}</p>
                          </div>
                          <button type="button" className="text-amber-500 hover:text-amber-700 transition" onClick={() => downloadCertificate(cert, course, student?.name)} title="Download">
                            <Download size={18} />
                          </button>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ══════════ MY COURSES ═══════════════════════════════════════════ */}
        {tab === "courses" && (
          <motion.div key="courses" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black">My Courses</h3>
                <p className="text-slate-500 text-sm mt-0.5">{myEnrollments.length} enrolled course{myEnrollments.length !== 1 ? "s" : ""}</p>
              </div>
              <Button className="rounded-2xl bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setTab("discover")}>
                <Plus size={15} className="mr-1.5" /> Enrol in More
              </Button>
            </div>
            {myEnrollments.length === 0 ? (
              <Card className="rounded-3xl border-dashed border-2">
                <CardContent className="p-12 text-center text-slate-400">
                  <BookOpen size={36} className="mx-auto mb-3 opacity-30" />
                  <p>No courses yet. <button type="button" className="text-blue-600 font-bold underline" onClick={() => setTab("discover")}>Discover courses →</button></p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-5">
                {myEnrollments.map(({ enrollment, course }, i) => {
                  const cert = myCerts.find(c => c.courseId === course.id);
                  const isComplete = enrollment.status === "Completed";
                  return (
                    <motion.div key={enrollment.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                      <Card className="rounded-3xl overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow">
                        <div className={`h-36 bg-gradient-to-br relative flex items-center justify-center ${isComplete ? "from-emerald-800 to-emerald-600" : "from-blue-900 to-violet-800"}`}>
                          <div className="opacity-15 absolute inset-0 flex items-center justify-center">
                            {isComplete ? <Award size={72} className="text-white" /> : <BookOpen size={72} className="text-white" />}
                          </div>
                          <span className={`absolute top-3 left-3 text-xs font-bold px-3 py-1.5 rounded-full backdrop-blur ${isComplete ? "bg-emerald-950/60 text-emerald-200" : "bg-blue-950/60 text-blue-200"}`}>{enrollment.status}</span>
                          {cert && (
                            <div className="absolute top-3 right-3 h-8 w-8 rounded-xl bg-amber-400 grid place-items-center" title="Certificate earned">
                              <Award size={16} className="text-amber-900" />
                            </div>
                          )}
                        </div>
                        <CardContent className="p-5 flex flex-col flex-1">
                          <span className="text-xs bg-slate-100 text-slate-600 font-semibold rounded-full px-3 py-1 w-fit">{course.level}</span>
                          <h4 className="font-black text-base mt-3 leading-snug flex-1">{course.title}</h4>
                          <p className="text-xs text-slate-500 mt-1">{course.modules} modules · {course.lessons} lessons</p>
                          <div className="mt-4">
                            <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                              <span>Progress</span><span className="font-black text-slate-950">{enrollment.progress}%</span>
                            </div>
                            <div className="h-2 rounded-full bg-slate-100">
                              <div className={`h-2 rounded-full transition-all ${isComplete ? "bg-emerald-500" : "bg-gradient-to-r from-blue-500 to-violet-500"}`} style={{ width: `${enrollment.progress}%` }} />
                            </div>
                          </div>
                          <div className="mt-4 grid gap-2">
                            {!isComplete ? (
                              <Button className="rounded-2xl bg-slate-950 hover:bg-slate-800 text-white" onClick={() => setActiveLesson({ enrollment, course })}>
                                <Play size={14} className="mr-2" /> {enrollment.progress > 0 ? "Continue Lesson" : "Start Learning"}
                              </Button>
                            ) : (
                              <Button className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => setActiveLesson({ enrollment, course })}>
                                <BookOpen size={14} className="mr-2" /> Review Course
                              </Button>
                            )}
                            {(isComplete || enrollment.progress >= 80) && (
                              <Button variant="outline" className="rounded-2xl border-violet-300 text-violet-700 hover:bg-violet-50" onClick={() => setTestCourse({ enrollment, course })}>
                                <FileText size={14} className="mr-2" /> {cert ? "Retake Final Exam" : "Take Final Exam"}
                              </Button>
                            )}
                            {cert && (
                              <Button variant="outline" className="rounded-2xl border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => downloadCertificate(cert, course, student?.name)}>
                                <Download size={14} className="mr-2" /> Download Certificate
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

        {/* ══════════ GRADES ════════════════════════════════════════════════ */}
        {tab === "grades" && (
          <motion.div key="grades" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div>
              <h3 className="text-2xl font-black">My Grades</h3>
              <p className="text-slate-500 text-sm mt-0.5">Progress, completion status, and final exam results.</p>
            </div>
            {myEnrollments.length === 0 ? (
              <Card className="rounded-3xl border-dashed border-2">
                <CardContent className="p-12 text-center text-slate-400">
                  <BarChart3 size={36} className="mx-auto mb-3 opacity-30" />
                  <p>No grades yet. Enrol and complete lessons to see your results here.</p>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Grade summary row */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Courses Enrolled",  value: myEnrollments.length,                                                        col: "bg-blue-50 text-blue-700" },
                    { label: "Completed",          value: completed,                                                                    col: "bg-emerald-50 text-emerald-700" },
                    { label: "Avg Score",          value: `${avgProgress}%`,                                                           col: "bg-violet-50 text-violet-700" },
                    { label: "Certificates Earned",value: myCerts.length,                                                              col: "bg-amber-50 text-amber-700" },
                  ].map(s => (
                    <Card key={s.label} className="rounded-3xl">
                      <CardContent className={`p-5 rounded-3xl ${s.col}`}>
                        <p className="text-3xl font-black">{s.value}</p>
                        <p className="text-xs font-semibold mt-1 opacity-75">{s.label}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Per-course grade cards */}
                <div className="space-y-4">
                  {myEnrollments.map(({ enrollment, course }) => {
                    const cert = myCerts.find(c => c.courseId === course.id);
                    const p = enrollment.progress;
                    const grade = p >= 90 ? { letter: "A", label: "Excellent",    col: "bg-emerald-100 text-emerald-700" }
                                : p >= 75 ? { letter: "B", label: "Good",         col: "bg-blue-100 text-blue-700" }
                                : p >= 60 ? { letter: "C", label: "Satisfactory", col: "bg-amber-100 text-amber-700" }
                                : p >= 40 ? { letter: "D", label: "Needs Work",   col: "bg-orange-100 text-orange-700" }
                                :           { letter: "F", label: "Incomplete",   col: "bg-red-100 text-red-700" };
                    return (
                      <motion.div key={enrollment.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
                        <Card className="rounded-3xl hover:shadow-md transition-shadow">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between gap-4 mb-5">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-black text-lg truncate">{course.title}</h4>
                                <p className="text-xs text-slate-500 mt-0.5">{course.level} · Enrolled {new Date(enrollment.enrolledAt).toLocaleDateString()}</p>
                              </div>
                              <div className={`w-14 h-14 rounded-2xl grid place-items-center shrink-0 ${grade.col}`}>
                                <span className="text-2xl font-black">{grade.letter}</span>
                              </div>
                            </div>
                            <div className="grid sm:grid-cols-4 gap-3 mb-4">
                              <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Progress</p>
                                <p className="text-2xl font-black">{p}%</p>
                                <div className="h-1.5 rounded-full bg-slate-200 mt-2">
                                  <div className="h-1.5 rounded-full bg-blue-500 transition-all" style={{ width: `${p}%` }} />
                                </div>
                              </div>
                              <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Grade</p>
                                <p className={`text-sm font-black px-3 py-1.5 rounded-xl inline-block ${grade.col}`}>{grade.label}</p>
                              </div>
                              <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Status</p>
                                <span className={`text-sm font-bold px-3 py-1.5 rounded-xl inline-block ${enrollment.status === "Completed" ? "bg-emerald-100 text-emerald-700" : "bg-blue-100 text-blue-700"}`}>
                                  {enrollment.status}
                                </span>
                                {enrollment.completedAt && <p className="text-[11px] text-slate-400 mt-1.5">{new Date(enrollment.completedAt).toLocaleDateString()}</p>}
                              </div>
                              <div className="rounded-2xl bg-slate-50 p-4">
                                <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wide mb-1">Certificate</p>
                                {cert ? (
                                  <>
                                    <p className="text-sm font-black text-amber-600">{cert.grade}</p>
                                    <p className="text-[11px] text-slate-400 font-mono mt-1 truncate">{cert.certificateCode}</p>
                                  </>
                                ) : (
                                  <p className="text-xs text-slate-400 leading-snug">
                                    {p >= 80 ? "Ready — take final exam" : `${80 - p}% more needed`}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="flex flex-wrap gap-2">
                              <Button size="sm" className="rounded-xl h-8 text-xs bg-slate-950 hover:bg-slate-800 text-white" onClick={() => setActiveLesson({ enrollment, course })}>
                                <Play size={12} className="mr-1.5" /> {p > 0 ? "Continue" : "Start"}
                              </Button>
                              {(enrollment.status === "Completed" || p >= 80) && (
                                <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs border-violet-300 text-violet-700 hover:bg-violet-50" onClick={() => setTestCourse({ enrollment, course })}>
                                  <FileText size={12} className="mr-1.5" /> Final Exam
                                </Button>
                              )}
                              {cert && (
                                <Button size="sm" variant="outline" className="rounded-xl h-8 text-xs border-amber-300 text-amber-700 hover:bg-amber-50" onClick={() => downloadCertificate(cert, course, student?.name)}>
                                  <Download size={12} className="mr-1.5" /> Certificate
                                </Button>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                      </motion.div>
                    );
                  })}
                </div>
              </>
            )}
          </motion.div>
        )}

        {/* ══════════ DISCOVER ════════════════════════════════════════════ */}
        {tab === "discover" && (
          <motion.div key="discover" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-2xl font-black">Discover Courses</h3>
                <p className="text-slate-500 text-sm mt-0.5">{availableCourses.length} course{availableCourses.length !== 1 ? "s" : ""} available for enrolment</p>
              </div>
            </div>
            {availableCourses.length === 0 ? (
              <Card className="rounded-3xl">
                <CardContent className="p-12 text-center">
                  <CheckCircle2 size={40} className="mx-auto mb-4 text-emerald-500" />
                  <h3 className="font-black text-xl mb-2">You're enrolled in everything!</h3>
                  <p className="text-slate-500">Check back later for new courses.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid lg:grid-cols-2 xl:grid-cols-3 gap-5">
                {availableCourses.map((course, i) => (
                  <motion.div key={course.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
                    <Card className="rounded-3xl overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow">
                      <div className="h-36 bg-gradient-to-br from-violet-800 to-blue-800 relative flex items-center justify-center">
                        <div className="opacity-15 absolute inset-0 flex items-center justify-center">
                          <GraduationCap size={72} className="text-white" />
                        </div>
                        <span className="absolute top-3 left-3 text-xs font-bold px-3 py-1.5 rounded-full bg-white/20 text-white backdrop-blur">{course.level}</span>
                        <span className="absolute top-3 right-3 text-xs font-bold px-3 py-1.5 rounded-full bg-blue-950/60 text-blue-200">Available</span>
                      </div>
                      <CardContent className="p-5 flex flex-col flex-1">
                        <h4 className="font-black text-base leading-snug flex-1">{course.title}</h4>
                        <p className="text-xs text-slate-500 mt-2">{course.modules} modules · {course.lessons} lessons</p>
                        {course.overview && <p className="text-xs text-slate-400 mt-2 line-clamp-3 leading-relaxed">{course.overview}</p>}
                        <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                          <p className="font-black text-xl text-slate-950">{course.price}</p>
                          <Button className="rounded-2xl bg-slate-950 hover:bg-slate-800 text-white"
                            disabled={enrolling === course.id} onClick={() => handleEnrol(course.id)}>
                            {enrolling === course.id
                              ? <><Loader2 size={14} className="animate-spin mr-1.5" />Enrolling…</>
                              : <><Plus size={14} className="mr-1.5" />Enrol Now</>}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        )}

        {/* ══════════ CERTIFICATES ════════════════════════════════════════ */}
        {tab === "certs" && (
          <motion.div key="certs" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
            <div>
              <h3 className="text-2xl font-black">My Certificates</h3>
              <p className="text-slate-500 text-sm mt-0.5">{myCerts.length} certificate{myCerts.length !== 1 ? "s" : ""} earned</p>
            </div>
            {myCerts.length === 0 ? (
              <Card className="rounded-3xl border-dashed border-2 border-amber-200">
                <CardContent className="p-12 text-center">
                  <div className="h-20 w-20 rounded-3xl bg-amber-100 text-amber-400 grid place-items-center mx-auto mb-5">
                    <Award size={36} />
                  </div>
                  <h3 className="text-xl font-black mb-2">No certificates yet</h3>
                  <p className="text-slate-500 mb-5 max-w-xs mx-auto">Complete a course and pass the final exam to earn your verified certificate.</p>
                  <Button className="rounded-2xl" onClick={() => setTab("courses")}>Go to My Courses</Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid lg:grid-cols-2 gap-5">
                {myCerts.map(cert => {
                  const course = allCourses.find(c => c.id === cert.courseId);
                  return (
                    <motion.div key={cert.id} initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
                      <Card className="rounded-3xl overflow-hidden border-amber-200">
                        {/* Certificate visual preview */}
                        <div className="bg-gradient-to-br from-amber-950 via-amber-900 to-yellow-900 text-white p-8 relative overflow-hidden">
                          <div className="absolute inset-0 opacity-10 pointer-events-none" style={{ backgroundImage: "radial-gradient(circle at 15% 85%, #fbbf24 0%, transparent 45%), radial-gradient(circle at 85% 15%, #f59e0b 0%, transparent 45%)" }} />
                          {/* Corner decorations */}
                          <div className="absolute top-3 left-3 w-7 h-7 border-t-2 border-l-2 border-amber-400/60 rounded-tl-sm" />
                          <div className="absolute top-3 right-3 w-7 h-7 border-t-2 border-r-2 border-amber-400/60 rounded-tr-sm" />
                          <div className="absolute bottom-3 left-3 w-7 h-7 border-b-2 border-l-2 border-amber-400/60 rounded-bl-sm" />
                          <div className="absolute bottom-3 right-3 w-7 h-7 border-b-2 border-r-2 border-amber-400/60 rounded-br-sm" />
                          <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-5">
                              <div className="h-10 w-10 rounded-xl bg-amber-500/70 grid place-items-center">
                                <Award size={18} />
                              </div>
                              <div>
                                <p className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">DasLearn Virtual University</p>
                                <p className="font-black text-sm">Certificate of Completion</p>
                              </div>
                            </div>
                            <p className="text-amber-300/70 text-xs mb-1">This certifies that</p>
                            <p className="text-2xl font-black">{student?.name ?? "Student"}</p>
                            <p className="text-amber-300/70 text-xs mt-1.5 mb-2">has successfully completed</p>
                            <p className="text-lg font-black leading-snug">{course?.title ?? "Course"}</p>
                            <div className="mt-5 flex items-center gap-6">
                              <div>
                                <p className="text-[10px] text-amber-400/60 uppercase tracking-widest">Grade</p>
                                <p className="font-black text-amber-200">{cert.grade}</p>
                              </div>
                              <div className="w-px h-8 bg-amber-400/20" />
                              <div>
                                <p className="text-[10px] text-amber-400/60 uppercase tracking-widest">Date Issued</p>
                                <p className="font-bold text-sm">{new Date(cert.issuedAt).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}</p>
                              </div>
                              <div className="w-px h-8 bg-amber-400/20" />
                              <div>
                                <p className="text-[10px] text-amber-400/60 uppercase tracking-widest">Level</p>
                                <p className="font-bold text-sm">{course?.level ?? "—"}</p>
                              </div>
                            </div>
                            <p className="text-[10px] text-amber-500/40 font-mono mt-4 tracking-widest">{cert.certificateCode}</p>
                          </div>
                        </div>
                        {/* Download action bar */}
                        <CardContent className="p-5 flex items-center justify-between gap-4 bg-amber-50">
                          <div>
                            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Certificate ID</p>
                            <p className="font-mono text-sm font-bold text-slate-800">{cert.certificateCode}</p>
                          </div>
                          <Button className="rounded-2xl bg-amber-500 hover:bg-amber-600 text-white font-bold"
                            onClick={() => downloadCertificate(cert, course, student?.name)}>
                            <Download size={14} className="mr-2" /> Download PDF
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
}

function Student({ onExit }) {
  const [loggedInStudent, setLoggedInStudent] = useState(null);
  if (!loggedInStudent) return <StudentLogin onLogin={setLoggedInStudent} onExit={onExit} />;
  return (
    <StudentContext.Provider value={{ studentId: loggedInStudent.id, student: loggedInStudent, logout: () => setLoggedInStudent(null) }}>
      <StudentDashboard onExit={onExit} />
    </StudentContext.Provider>
  );
}

function CourseBuilder() {
  // ── top-level mode picker: "choose" | "ai" | "manual"
  const [mode, setMode] = useState("choose");

  function handleReset() { setMode("choose"); }

  if (mode === "ai")     return <CourseBuilderAI     onBack={handleReset} />;
  if (mode === "manual") return <CourseBuilderManual onBack={handleReset} />;

  // ── MODE CHOOSER ─────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black">Course Builder</h2>

      <div className="rounded-3xl bg-gradient-to-br from-slate-950 to-slate-800 text-white p-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm mb-4">
          <Layers size={15} /> Admin · Course Creation
        </div>
        <h3 className="text-2xl font-black">How would you like to build this course?</h3>
        <p className="mt-2 text-slate-300 text-sm max-w-2xl">
          Build a course your way — let AI design everything from a topic and syllabus, or enter every detail manually.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        {/* AI Builder */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => setMode("ai")}
          className="rounded-3xl border-2 border-violet-300 bg-gradient-to-br from-violet-50 to-white p-7 cursor-pointer group hover:border-violet-500 hover:shadow-lg transition-all"
        >
          <div className="h-14 w-14 rounded-2xl bg-violet-600 text-white grid place-items-center mb-5">
            <Sparkles size={28} />
          </div>
          <h3 className="text-xl font-black text-violet-900">AI Course Creator</h3>
          <p className="mt-2 text-sm text-violet-700 leading-relaxed">
            Enter a topic and paste your syllabus. The AI reads it and auto-generates the full course — modules, units, lessons, slides, quizzes and a final exam.
          </p>
          <ul className="mt-4 space-y-1.5">
            {["Generates structure from your syllabus", "Creates all slides, quizzes & final exam", "AI audio tutor for every lesson", "Ready in minutes"].map(f => (
              <li key={f} className="flex items-center gap-2 text-sm text-violet-800">
                <CheckCircle2 size={14} className="text-violet-500 shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Button className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white w-full">
              <Sparkles size={15} className="mr-2" /> Build with AI
            </Button>
          </div>
        </motion.div>

        {/* Manual Builder */}
        <motion.div
          whileHover={{ y: -3 }}
          onClick={() => setMode("manual")}
          className="rounded-3xl border-2 border-slate-200 bg-white p-7 cursor-pointer group hover:border-slate-400 hover:shadow-lg transition-all"
        >
          <div className="h-14 w-14 rounded-2xl bg-slate-900 text-white grid place-items-center mb-5">
            <FileText size={28} />
          </div>
          <h3 className="text-xl font-black">Manual Course Builder</h3>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Fill in every detail yourself — title, description, level, modules, units and lessons. You control the full structure with no AI involved.
          </p>
          <ul className="mt-4 space-y-1.5">
            {["Define exact module & unit structure", "Write your own descriptions", "Set price, level & audience", "Publish immediately"].map(f => (
              <li key={f} className="flex items-center gap-2 text-sm text-slate-700">
                <CheckCircle2 size={14} className="text-slate-400 shrink-0" /> {f}
              </li>
            ))}
          </ul>
          <div className="mt-6">
            <Button variant="outline" className="rounded-2xl w-full border-2">
              <FileText size={15} className="mr-2" /> Build Manually
            </Button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// ── AI COURSE BUILDER ────────────────────────────────────────────────────────
function CourseBuilderAI({ onBack }) {
  const [step,           setStep]           = useState("form");
  const [form,           setForm]           = useState({ title: "", targetLearners: "", level: "", modules: "8", unitsPerModule: "6", slidesPerLesson: "10", syllabus: "" });
  const [outline,        setOutline]        = useState(null);
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState(null);
  const [lessonsToBuild, setLessonsToBuild] = useState(10);
  const [buildLog,       setBuildLog]       = useState([]);
  const [buildDone,      setBuildDone]      = useState(false);
  const [publishedTitle, setPublishedTitle] = useState("");
  const [showAdvanced,   setShowAdvanced]   = useState(false);

  async function handleGenerateOutline() {
    setError(null); setOutline(null); setLoading(true);
    try {
      const result = await generateCourse(form);
      setOutline(result);
      setStep("outline");
    } catch (err) {
      setError(err.message || "Failed to generate course. Check your API key.");
    } finally { setLoading(false); }
  }

  async function handleQuickPublish() {
    if (!outline) return;
    await addCourse({
      title:    outline.title,
      level:    outline.level || form.level || "Certificate",
      modules:  outline.totalModules,
      lessons:  outline.totalLessons,
      price:    "GH₵350",
      status:   "Published",
      students: 0,
      overview: outline.overview || "",
      syllabus: form.syllabus || "",
    });
    setPublishedTitle(outline.title);
    setStep("complete");
    setBuildDone(false);
  }

  async function handleBuildFull() {
    if (!outline) return;
    setStep("building");
    setBuildLog([]);
    setBuildDone(false);

    const log = (msg) => setBuildLog(prev => [...prev, msg]);
    const replaceLastLog = (msg) => setBuildLog(prev => [...prev.slice(0, -1), msg]);

    const courseId = await addCourse({
      title:    outline.title,
      level:    outline.level || form.level || "Certificate",
      modules:  outline.totalModules,
      lessons:  outline.totalLessons,
      price:    "GH₵350",
      status:   "Published",
      students: 0,
      overview: outline.overview || "",
      syllabus: form.syllabus || "",
    });
    log(`✓ Course published (ID #${courseId})`);

    const total = Math.min(lessonsToBuild, outline.totalLessons || 999);
    for (let i = 1; i <= total; i++) {
      log(`⏳ Generating Lesson ${i} of ${total}…`);
      try {
        const content = await generateLesson({
          courseTitle:    outline.title,
          courseOverview: outline.overview || outline.title,
          level:          outline.level || form.level || "Certificate",
          lessonNumber:   i,
          totalLessons:   outline.totalLessons || 10,
          syllabus:       form.syllabus || "",
          slidesPerLesson: parseInt(form.slidesPerLesson) || 10,
        });
        await saveCourseContent(courseId, "lesson", i, content);
        replaceLastLog(`✓ Lesson ${i}: "${content.lessonTitle}"`);
      } catch (err) {
        replaceLastLog(`✗ Lesson ${i}: ${err.message}`);
      }
    }

    log("⏳ Generating Final Course Examination…");
    try {
      const test = await generateCourseTest({
        courseTitle:    outline.title,
        courseOverview: outline.overview || outline.title,
        level:          outline.level || form.level || "Certificate",
        syllabus:       form.syllabus || "",
      });
      await saveCourseContent(courseId, "test", null, test);
      replaceLastLog(`✓ Final Exam: "${test.testTitle}" — ${test.questions?.length ?? 20} questions`);
    } catch (err) {
      replaceLastLog(`✗ Final Exam: ${err.message}`);
    }

    setPublishedTitle(outline.title);
    setBuildDone(true);
  }

  function reset() {
    setStep("form"); setOutline(null); setError(null);
    setBuildLog([]); setBuildDone(false); setPublishedTitle("");
    setForm({ title: "", targetLearners: "", level: "", modules: "8", unitsPerModule: "6", slidesPerLesson: "10", syllabus: "" });
    setShowAdvanced(false);
  }

  // ── COMPLETE ──────────────────────────────────────────────────────────────
  if (step === "complete") return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black">AI Course Builder</h2>
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <Card className="rounded-3xl border-emerald-200 bg-emerald-50">
          <CardContent className="p-8 flex flex-col items-center text-center gap-4">
            <div className="h-16 w-16 rounded-3xl bg-emerald-600 text-white grid place-items-center">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-900">
                {buildDone ? "Full Course Ready!" : "Course Published!"}
              </p>
              <p className="text-emerald-700 mt-1">
                "{publishedTitle}" is live and available to students.
                {buildDone && " All lesson content and the final exam have been pre-generated."}
              </p>
            </div>
            <div className="flex gap-3 mt-2 flex-wrap justify-center">
              <Button className="rounded-2xl" onClick={reset}>Build Another with AI</Button>
              <Button variant="outline" className="rounded-2xl" onClick={onBack}>← Back to Builder</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
      {buildDone && buildLog.length > 0 && (
        <Card className="rounded-3xl">
          <CardContent className="p-6">
            <p className="font-black text-sm mb-3 text-slate-500 uppercase tracking-widest">Build Log</p>
            <div className="space-y-1.5">
              {buildLog.map((entry, i) => (
                <p key={i} className={`text-sm font-mono ${entry.startsWith("✓") ? "text-emerald-700" : entry.startsWith("✗") ? "text-red-600" : "text-slate-500"}`}>{entry}</p>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );

  // ── BUILDING ──────────────────────────────────────────────────────────────
  if (step === "building") return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black">AI Course Builder</h2>
      <Card className="rounded-3xl">
        <CardContent className="p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-12 w-12 rounded-2xl bg-violet-100 grid place-items-center shrink-0">
              <Loader2 size={24} className="animate-spin text-violet-600" />
            </div>
            <div>
              <p className="font-black text-lg">Building Full Course Content</p>
              <p className="text-slate-500 text-sm">AI is generating slides, quizzes and the final exam…</p>
            </div>
          </div>
          {(() => {
            const total = Math.min(lessonsToBuild, outline?.totalLessons || lessonsToBuild) + 1;
            const done  = buildLog.filter(l => l.startsWith("✓")).length;
            const pct   = Math.round((done / total) * 100);
            return (
              <div className="mb-6">
                <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                  <span>{done} of {total} generated</span>
                  <span className="font-bold">{pct}%</span>
                </div>
                <div className="h-3 rounded-full bg-slate-100">
                  <motion.div className="h-3 rounded-full bg-violet-500" animate={{ width: `${pct}%` }} transition={{ duration: 0.4 }} />
                </div>
              </div>
            );
          })()}
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {buildLog.map((entry, i) => (
              <motion.p key={i} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                className={`text-sm font-mono px-3 py-1.5 rounded-xl ${
                  entry.startsWith("✓") ? "bg-emerald-50 text-emerald-700" :
                  entry.startsWith("✗") ? "bg-red-50 text-red-600" :
                  "bg-slate-50 text-slate-500"
                }`}>
                {entry}
              </motion.p>
            ))}
          </div>
          {buildDone && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6">
              <Button className="rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white w-full" onClick={() => setStep("complete")}>
                <CheckCircle2 size={16} className="mr-2" /> Done — View Summary
              </Button>
            </motion.div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={onBack} className="text-sm text-slate-400 hover:text-slate-700 font-semibold flex items-center gap-1 transition">
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-3xl font-black">AI Course Creator</h2>
      </div>

      {/* Form */}
      {step === "form" && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-slate-950 to-slate-800 text-white p-8">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm mb-4">
              <Sparkles size={15} /> AI Course Creator
            </div>
            <h3 className="text-2xl font-black leading-tight">Create a full course in minutes</h3>
            <p className="mt-2 text-slate-300 text-sm max-w-2xl">
              Enter your course topic and paste your syllabus. The AI reads your syllabus and automatically designs the full course structure — modules, units, lessons, slides, quizzes and a final exam.
            </p>
          </div>

          <Card className="rounded-3xl">
            <CardContent className="p-8 space-y-8">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-slate-950 text-white grid place-items-center text-xs font-black">1</div>
                  <label className="text-base font-black">Course Topic <span className="text-red-500">*</span></label>
                </div>
                <p className="text-sm text-slate-400 pl-9">Enter the subject or title of the course.</p>
                <input
                  className="w-full rounded-2xl border-2 px-5 py-3.5 text-lg font-semibold outline-none focus:ring-2 focus:ring-slate-300 focus:border-slate-400 transition"
                  placeholder="e.g. Introduction to Business Management"
                  value={form.title}
                  onChange={e => setForm(prev => ({ ...prev, title: e.target.value }))}
                  autoFocus
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="h-7 w-7 rounded-lg bg-slate-950 text-white grid place-items-center text-xs font-black">2</div>
                  <label className="text-base font-black">Course Syllabus</label>
                  <span className="text-xs text-slate-400 bg-slate-100 rounded-full px-2 py-0.5">Recommended</span>
                </div>
                <p className="text-sm text-slate-400 pl-9">
                  Paste your complete syllabus — topics, units, outcomes, prescribed content. The AI derives the level, audience, modules and all lesson content directly from this.
                </p>
                <textarea
                  rows={15}
                  className="w-full rounded-2xl border-2 px-5 py-4 outline-none focus:ring-2 focus:ring-slate-300 focus:border-slate-400 resize-y font-mono text-sm leading-relaxed transition"
                  placeholder={`Unit 1: Introduction to the field\n  - Definition and scope\n  - Historical context\n  - Key terminology\n\nUnit 2: Core principles\n  - Fundamental concepts\n  - Theoretical frameworks\n  - Application methods\n\nUnit 3: Practical application\n  - Case studies\n  - Industry examples\n  - Best practices\n\nLearning Outcomes:\n  - Learners will be able to...`}
                  value={form.syllabus}
                  onChange={e => setForm(prev => ({ ...prev, syllabus: e.target.value }))}
                />
                <div className="pl-9">
                  {form.syllabus.trim() ? (
                    <p className="text-xs text-emerald-600 font-medium">
                      ✓ {form.syllabus.trim().split("\n").filter(Boolean).length} lines · The AI will derive level, modules and all content from this syllabus
                    </p>
                  ) : (
                    <p className="text-xs text-amber-600">
                      ⚠ No syllabus yet — you can still generate from topic alone, but adding a syllabus produces a much more accurate and detailed course.
                    </p>
                  )}
                </div>
              </div>

              <div className="pl-9">
                <button type="button"
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-400 hover:text-slate-700 transition"
                  onClick={() => setShowAdvanced(v => !v)}
                >
                  <ChevronRight size={15} className={`transition-transform duration-200 ${showAdvanced ? "rotate-90" : ""}`} />
                  Advanced Options — target audience, level, module count
                </button>
                <AnimatePresence>
                  {showAdvanced && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                      <div className="mt-4 grid sm:grid-cols-2 gap-4 p-5 rounded-2xl bg-slate-50 border">
                        <p className="sm:col-span-2 text-xs text-slate-500">
                          These fields are <strong>optional</strong>. When a syllabus is provided, the AI infers level, audience and module count from it.
                        </p>
                        {[
                          { key: "targetLearners", label: "Target learners",   placeholder: "e.g. Final year students, working professionals" },
                          { key: "level",          label: "Academic level",    placeholder: "e.g. Certificate, Diploma, Degree" },
                          { key: "modules",        label: "Number of modules", placeholder: "e.g. 4 (AI will decide if blank)" },
                          { key: "unitsPerModule", label: "Units per module",  placeholder: "e.g. 2 (AI will decide if blank)" },
                        ].map(({ key, label, placeholder }) => (
                          <label key={key} className="space-y-1.5">
                            <span className="text-sm font-semibold text-slate-600">{label}</span>
                            <input
                              className="w-full rounded-xl border px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-slate-300"
                              placeholder={placeholder}
                              value={form[key]}
                              onChange={e => setForm(prev => ({ ...prev, [key]: e.target.value }))}
                            />
                          </label>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex items-center gap-4 pl-9">
                <Button onClick={handleGenerateOutline} disabled={loading || !form.title.trim()}
                  className="rounded-2xl h-12 px-8 text-base font-bold bg-slate-950 hover:bg-slate-800 text-white disabled:opacity-40">
                  {loading ? (
                    <><Loader2 size={17} className="animate-spin mr-2" /> Analysing &amp; Generating…</>
                  ) : (
                    <><Sparkles size={17} className="mr-2" /> Generate Course Outline</>
                  )}
                </Button>
                {loading && (
                  <p className="text-sm text-slate-500 animate-pulse">
                    {form.syllabus.trim() ? "AI is reading your syllabus and designing the course…" : "AI is designing your course structure…"}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {error && (
        <Card className="rounded-3xl border-red-200 bg-red-50">
          <CardContent className="p-5">
            <p className="text-red-700 font-semibold">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Outline preview + action panel */}
      {step === "outline" && outline && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
          <Card className="rounded-3xl border-violet-200 bg-violet-50">
            <CardContent className="p-6">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-violet-500 mb-1">Course Generated</p>
                  <h3 className="font-black text-xl text-violet-900">{outline.title}</h3>
                  {(outline.level || outline.targetLearners) && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {outline.level && <span className="text-xs bg-violet-200 text-violet-800 rounded-full px-3 py-0.5 font-semibold">{outline.level}</span>}
                      {outline.targetLearners && <span className="text-xs bg-violet-100 text-violet-700 rounded-full px-3 py-0.5">{outline.targetLearners}</span>}
                    </div>
                  )}
                </div>
                <button type="button" onClick={() => setStep("form")}
                  className="text-xs text-violet-600 hover:text-violet-900 font-semibold underline underline-offset-2 shrink-0 mt-1">
                  ← Edit
                </button>
              </div>
              <p className="text-violet-800 mt-3 text-sm leading-relaxed">{outline.overview}</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {[
                  { label: "Modules",  value: outline.totalModules },
                  { label: "Units",    value: outline.totalUnits },
                  { label: "Lessons",  value: outline.totalLessons },
                  { label: "Slides",   value: outline.totalSlides },
                ].map(s => (
                  <div key={s.label} className="rounded-2xl bg-violet-100 px-4 py-2 text-center">
                    <p className="text-2xl font-black text-violet-900">{s.value}</p>
                    <p className="text-xs text-violet-700">{s.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {outline.learningOutcomes?.length > 0 && (
            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <h4 className="font-black mb-3">Learning Outcomes</h4>
                <ul className="space-y-2">
                  {outline.learningOutcomes.map((o, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700 text-sm">
                      <CheckCircle2 size={16} className="mt-0.5 text-emerald-600 shrink-0" /> {o}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {outline.modules?.length > 0 && (
            <Card className="rounded-3xl">
              <CardContent className="p-6">
                <h4 className="font-black mb-4">Course Modules</h4>
                <div className="space-y-3">
                  {outline.modules.map(mod => (
                    <div key={mod.id} className="rounded-2xl border p-4">
                      <p className="font-bold text-sm">Module {mod.id}: {mod.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{mod.description}</p>
                      {mod.units?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {mod.units.map(u => (
                            <span key={u.id} className="text-xs bg-slate-100 rounded-full px-3 py-1">
                              Unit {u.id}: {u.title} ({u.lessons?.length ?? 0} lessons)
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <Card className="rounded-3xl border-2 border-slate-200">
            <CardContent className="p-6 space-y-5">
              <p className="font-black text-lg">How would you like to publish?</p>
              <div className="rounded-2xl border p-5 hover:border-slate-400 transition cursor-pointer group" onClick={handleQuickPublish}>
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-slate-100 group-hover:bg-slate-200 grid place-items-center shrink-0 transition">
                    <Play size={18} className="text-slate-600" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold">Quick Publish</p>
                    <p className="text-sm text-slate-500 mt-0.5">Publish the course structure now. Lesson slides and quizzes are generated on-demand when students access each lesson.</p>
                  </div>
                  <Button variant="outline" className="rounded-2xl shrink-0 self-center" onClick={e => { e.stopPropagation(); handleQuickPublish(); }}>
                    Publish Now
                  </Button>
                </div>
              </div>

              <div className="rounded-2xl border-2 border-violet-300 bg-violet-50 p-5">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-violet-600 grid place-items-center shrink-0">
                    <Database size={18} className="text-white" />
                  </div>
                  <div className="flex-1">
                    <p className="font-bold text-violet-900">Build Full Course Content</p>
                    <p className="text-sm text-violet-700 mt-0.5">Pre-generate slides, quizzes, and a final exam. Students get instant access with no loading time.</p>
                    <div className="mt-4 flex items-center gap-3 flex-wrap">
                      <label className="text-sm font-semibold text-violet-900">Lessons to generate:</label>
                      <div className="flex gap-2">
                        {[3, 6, 9, 12].map(n => (
                          <button key={n} type="button" onClick={() => setLessonsToBuild(n)}
                            className={`h-9 w-12 rounded-xl text-sm font-bold transition ${lessonsToBuild === n ? "bg-violet-600 text-white" : "bg-violet-100 text-violet-700 hover:bg-violet-200"}`}>{n}</button>
                        ))}
                      </div>
                      <span className="text-xs text-violet-600">+ 1 final exam · ~{lessonsToBuild * 15 + 15}s total</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex gap-3 justify-end">
                  <Button variant="outline" className="rounded-2xl text-slate-600" onClick={() => setStep("form")}>Edit Form</Button>
                  <Button className="rounded-2xl bg-violet-600 hover:bg-violet-700 text-white" onClick={handleBuildFull}>
                    <Layers size={15} className="mr-2" /> Build &amp; Publish Full Content
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </div>
  );
}

// ── MANUAL COURSE BUILDER ─────────────────────────────────────────────────────
function CourseBuilderManual({ onBack }) {
  const emptyModule = (id) => ({ id, title: "", description: "", units: [{ id: 1, title: "", lessons: [""] }] });

  const [step,    setStep]    = useState("details"); // "details" | "structure" | "review"
  const [saving,  setSaving]  = useState(false);
  const [saved,   setSaved]   = useState(false);
  const [details, setDetails] = useState({
    title: "", overview: "", level: "Certificate", targetLearners: "",
    price: "GH₵350", status: "Draft",
  });
  const [mods, setMods] = useState([emptyModule(1)]);

  // ── helpers ──────────────────────────────────────────────────────────────
  function setDetail(k, v) { setDetails(p => ({ ...p, [k]: v })); }

  function addModule() { setMods(p => [...p, emptyModule(p.length + 1)]); }
  function removeModule(mi) { setMods(p => p.filter((_, i) => i !== mi).map((m, i) => ({ ...m, id: i + 1 }))); }
  function setModField(mi, k, v) { setMods(p => p.map((m, i) => i === mi ? { ...m, [k]: v } : m)); }

  function addUnit(mi) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: [...m.units, { id: m.units.length + 1, title: "", lessons: [""] }] } : m)); }
  function removeUnit(mi, ui) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: m.units.filter((_, j) => j !== ui).map((u, j) => ({ ...u, id: j + 1 })) } : m)); }
  function setUnitTitle(mi, ui, v) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: m.units.map((u, j) => j === ui ? { ...u, title: v } : u) } : m)); }

  function addLesson(mi, ui) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: m.units.map((u, j) => j === ui ? { ...u, lessons: [...u.lessons, ""] } : u) } : m)); }
  function removeLesson(mi, ui, li) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: m.units.map((u, j) => j === ui ? { ...u, lessons: u.lessons.filter((_, k) => k !== li) } : u) } : m)); }
  function setLesson(mi, ui, li, v) { setMods(p => p.map((m, i) => i === mi ? { ...m, units: m.units.map((u, j) => j === ui ? { ...u, lessons: u.lessons.map((l, k) => k === li ? v : l) } : u) } : m)); }

  const totalUnits   = mods.reduce((s, m) => s + m.units.length, 0);
  const totalLessons = mods.reduce((s, m) => m.units.reduce((su, u) => su + u.lessons.filter(Boolean).length, s), 0);

  async function handlePublish(status) {
    setSaving(true);
    await addCourse({
      title:    details.title,
      level:    details.level,
      modules:  mods.length,
      lessons:  totalLessons,
      price:    details.price || "GH₵350",
      status,
      students: 0,
      overview: details.overview || "",
      syllabus: "",
    });
    setSaving(false);
    setSaved(true);
  }

  // ── SAVED ─────────────────────────────────────────────────────────────────
  if (saved) return (
    <div className="space-y-6">
      <h2 className="text-3xl font-black">Manual Course Builder</h2>
      <motion.div initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}>
        <Card className="rounded-3xl border-emerald-200 bg-emerald-50">
          <CardContent className="p-8 flex flex-col items-center text-center gap-4">
            <div className="h-16 w-16 rounded-3xl bg-emerald-600 text-white grid place-items-center">
              <CheckCircle2 size={32} />
            </div>
            <div>
              <p className="text-2xl font-black text-emerald-900">Course Saved!</p>
              <p className="text-emerald-700 mt-1">"{details.title}" has been added to the course library.</p>
            </div>
            <div className="flex gap-3 mt-2 flex-wrap justify-center">
              <Button className="rounded-2xl" onClick={() => { setSaved(false); setStep("details"); setDetails({ title: "", overview: "", level: "Certificate", targetLearners: "", price: "GH₵350", status: "Draft" }); setMods([emptyModule(1)]); }}>
                Create Another
              </Button>
              <Button variant="outline" className="rounded-2xl" onClick={onBack}>← Back to Builder</Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button type="button" onClick={step === "details" ? onBack : () => setStep("details")}
          className="text-sm text-slate-400 hover:text-slate-700 font-semibold flex items-center gap-1 transition">
          <ChevronLeft size={16} /> {step === "details" ? "Back" : "Course Details"}
        </button>
        <h2 className="text-3xl font-black">Manual Course Builder</h2>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {["details", "structure", "review"].map((s, i) => (
          <React.Fragment key={s}>
            <div className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition ${step === s ? "bg-slate-950 text-white" : i < ["details","structure","review"].indexOf(step) ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-400"}`}>
              {i < ["details","structure","review"].indexOf(step) ? <CheckCircle2 size={13} /> : <span className="text-xs font-black">{i+1}</span>}
              {s === "details" ? "Course Details" : s === "structure" ? "Modules & Lessons" : "Review & Publish"}
            </div>
            {i < 2 && <div className="h-px w-6 bg-slate-200 shrink-0" />}
          </React.Fragment>
        ))}
      </div>

      {/* ── STEP 1: Course Details ─────────────────────────────────────────── */}
      {step === "details" && (
        <Card className="rounded-3xl">
          <CardContent className="p-8 space-y-6">
            <h3 className="font-black text-lg">Course Details</h3>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">Course Title <span className="text-red-500">*</span></span>
              <input className="w-full rounded-2xl border-2 px-4 py-3 text-base font-semibold outline-none focus:ring-2 focus:ring-slate-300 transition"
                placeholder="e.g. Diploma in Accounting & Finance"
                value={details.title} onChange={e => setDetail("title", e.target.value)} autoFocus />
            </label>

            <label className="block space-y-1.5">
              <span className="text-sm font-semibold">Course Overview / Description</span>
              <textarea rows={4} className="w-full rounded-2xl border-2 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 resize-y transition"
                placeholder="Describe what this course covers and what learners will achieve..."
                value={details.overview} onChange={e => setDetail("overview", e.target.value)} />
            </label>

            <div className="grid sm:grid-cols-2 gap-5">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Academic Level</span>
                <select className="w-full rounded-2xl border-2 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                  value={details.level} onChange={e => setDetail("level", e.target.value)}>
                  {["Certificate","Diploma","Higher Diploma","Degree","Postgraduate Diploma","Masters","PhD","Short Course","Professional"].map(l => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Target Learners</span>
                <input className="w-full rounded-2xl border-2 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 transition"
                  placeholder="e.g. Working professionals, School leavers"
                  value={details.targetLearners} onChange={e => setDetail("targetLearners", e.target.value)} />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Course Price</span>
                <input className="w-full rounded-2xl border-2 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 transition"
                  placeholder="e.g. GH₵350"
                  value={details.price} onChange={e => setDetail("price", e.target.value)} />
              </label>

              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Initial Status</span>
                <select className="w-full rounded-2xl border-2 px-4 py-3 text-sm outline-none focus:ring-2 focus:ring-slate-300 bg-white"
                  value={details.status} onChange={e => setDetail("status", e.target.value)}>
                  <option>Draft</option>
                  <option>Published</option>
                  <option>Coming Soon</option>
                </select>
              </label>
            </div>

            <div className="flex justify-end">
              <Button onClick={() => setStep("structure")} disabled={!details.title.trim()}
                className="rounded-2xl h-11 px-8 font-bold bg-slate-950 text-white disabled:opacity-40">
                Next: Add Modules &amp; Lessons <ChevronRight size={16} className="ml-1" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* ── STEP 2: Structure ─────────────────────────────────────────────── */}
      {step === "structure" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex gap-4 text-sm text-slate-500">
              <span><strong className="text-slate-900">{mods.length}</strong> modules</span>
              <span><strong className="text-slate-900">{totalUnits}</strong> units</span>
              <span><strong className="text-slate-900">{totalLessons}</strong> lessons</span>
            </div>
            <Button onClick={addModule} variant="outline" className="rounded-2xl h-9 text-sm">
              <Plus size={14} className="mr-1" /> Add Module
            </Button>
          </div>

          {mods.map((mod, mi) => (
            <Card key={mod.id} className="rounded-3xl">
              <CardContent className="p-6 space-y-4">
                {/* Module header */}
                <div className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-xl bg-slate-950 text-white grid place-items-center text-xs font-black shrink-0 mt-0.5">
                    M{mod.id}
                  </div>
                  <div className="flex-1 space-y-2">
                    <input
                      className="w-full rounded-xl border-2 px-4 py-2.5 font-bold text-sm outline-none focus:ring-2 focus:ring-slate-300 transition"
                      placeholder={`Module ${mod.id} title (e.g. Introduction to Accounting)`}
                      value={mod.title}
                      onChange={e => setModField(mi, "title", e.target.value)}
                    />
                    <input
                      className="w-full rounded-xl border px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200 text-slate-600 transition"
                      placeholder="Brief module description (optional)"
                      value={mod.description}
                      onChange={e => setModField(mi, "description", e.target.value)}
                    />
                  </div>
                  {mods.length > 1 && (
                    <button type="button" onClick={() => removeModule(mi)} className="text-slate-300 hover:text-red-500 transition mt-1 shrink-0">
                      <X size={18} />
                    </button>
                  )}
                </div>

                {/* Units */}
                <div className="pl-11 space-y-3">
                  {mod.units.map((unit, ui) => (
                    <div key={unit.id} className="rounded-2xl border bg-slate-50 p-4 space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black bg-slate-200 text-slate-600 rounded-lg px-2 py-0.5">U{unit.id}</span>
                        <input
                          className="flex-1 rounded-xl border px-3 py-2 text-sm font-semibold outline-none focus:ring-2 focus:ring-slate-300 bg-white transition"
                          placeholder={`Unit ${unit.id} title (e.g. Basic Accounting Concepts)`}
                          value={unit.title}
                          onChange={e => setUnitTitle(mi, ui, e.target.value)}
                        />
                        {mod.units.length > 1 && (
                          <button type="button" onClick={() => removeUnit(mi, ui)} className="text-slate-300 hover:text-red-400 transition shrink-0">
                            <X size={15} />
                          </button>
                        )}
                      </div>

                      {/* Lessons */}
                      <div className="space-y-2 pl-2">
                        {unit.lessons.map((lesson, li) => (
                          <div key={li} className="flex items-center gap-2">
                            <span className="text-xs text-slate-400 w-5 text-right shrink-0">{li + 1}.</span>
                            <input
                              className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-slate-200 bg-white transition"
                              placeholder={`Lesson ${li + 1} title`}
                              value={lesson}
                              onChange={e => setLesson(mi, ui, li, e.target.value)}
                            />
                            {unit.lessons.length > 1 && (
                              <button type="button" onClick={() => removeLesson(mi, ui, li)} className="text-slate-300 hover:text-red-400 transition shrink-0">
                                <X size={14} />
                              </button>
                            )}
                          </div>
                        ))}
                        <button type="button" onClick={() => addLesson(mi, ui)}
                          className="text-xs text-slate-400 hover:text-slate-700 font-semibold flex items-center gap-1 transition pl-7">
                          <Plus size={12} /> Add Lesson
                        </button>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={() => addUnit(mi)}
                    className="text-xs text-slate-400 hover:text-slate-700 font-semibold flex items-center gap-1.5 transition">
                    <Plus size={13} /> Add Unit to Module {mod.id}
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}

          <div className="flex justify-between">
            <Button variant="outline" className="rounded-2xl" onClick={() => setStep("details")}>
              <ChevronLeft size={15} className="mr-1" /> Back
            </Button>
            <Button onClick={() => setStep("review")} disabled={mods.every(m => !m.title.trim())}
              className="rounded-2xl h-11 px-8 font-bold bg-slate-950 text-white disabled:opacity-40">
              Review &amp; Publish <ChevronRight size={16} className="ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* ── STEP 3: Review ────────────────────────────────────────────────── */}
      {step === "review" && (
        <div className="space-y-5">
          <Card className="rounded-3xl border-2 border-slate-200">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-1">Course Preview</p>
                  <h3 className="font-black text-xl">{details.title}</h3>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <span className="text-xs bg-slate-100 rounded-full px-3 py-0.5 font-semibold">{details.level}</span>
                    {details.targetLearners && <span className="text-xs bg-slate-100 rounded-full px-3 py-0.5">{details.targetLearners}</span>}
                    <span className="text-xs bg-slate-100 rounded-full px-3 py-0.5">{details.price}</span>
                    <span className={`text-xs rounded-full px-3 py-0.5 font-semibold ${details.status === "Published" ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>{details.status}</span>
                  </div>
                </div>
                <button type="button" onClick={() => setStep("details")} className="text-xs text-slate-400 hover:text-slate-700 underline underline-offset-2 font-semibold">Edit</button>
              </div>
              {details.overview && <p className="text-sm text-slate-600 leading-relaxed">{details.overview}</p>}
              <div className="flex gap-4 text-sm">
                <div className="rounded-2xl bg-slate-100 px-4 py-2 text-center"><p className="text-xl font-black">{mods.length}</p><p className="text-xs text-slate-500">Modules</p></div>
                <div className="rounded-2xl bg-slate-100 px-4 py-2 text-center"><p className="text-xl font-black">{totalUnits}</p><p className="text-xs text-slate-500">Units</p></div>
                <div className="rounded-2xl bg-slate-100 px-4 py-2 text-center"><p className="text-xl font-black">{totalLessons}</p><p className="text-xs text-slate-500">Lessons</p></div>
              </div>
            </CardContent>
          </Card>

          {/* Module summary */}
          <Card className="rounded-3xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-black">Structure</h4>
                <button type="button" onClick={() => setStep("structure")} className="text-xs text-slate-400 hover:text-slate-700 underline underline-offset-2 font-semibold">Edit</button>
              </div>
              <div className="space-y-3">
                {mods.map(mod => (
                  <div key={mod.id} className="rounded-2xl border p-4">
                    <p className="font-bold text-sm">Module {mod.id}: {mod.title || <span className="text-slate-400 font-normal italic">Untitled</span>}</p>
                    {mod.description && <p className="text-xs text-slate-500 mt-0.5">{mod.description}</p>}
                    <div className="mt-2 flex flex-wrap gap-2">
                      {mod.units.map(u => (
                        <span key={u.id} className="text-xs bg-slate-100 rounded-full px-3 py-1">
                          Unit {u.id}: {u.title || "Untitled"} ({u.lessons.filter(Boolean).length} lessons)
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-2 border-slate-900">
            <CardContent className="p-6 space-y-4">
              <p className="font-black text-lg">Publish Course</p>
              <div className="grid sm:grid-cols-2 gap-3">
                <button type="button" onClick={() => handlePublish("Draft")} disabled={saving}
                  className="rounded-2xl border-2 p-4 text-left hover:border-slate-400 transition disabled:opacity-50">
                  <p className="font-bold">Save as Draft</p>
                  <p className="text-sm text-slate-500 mt-0.5">Save the course structure without publishing. You can add lesson content later.</p>
                </button>
                <button type="button" onClick={() => handlePublish("Published")} disabled={saving}
                  className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 text-left hover:bg-emerald-100 transition disabled:opacity-50">
                  <p className="font-bold text-emerald-900">Publish Now</p>
                  <p className="text-sm text-emerald-700 mt-0.5">Make the course live immediately. Students can enrol right away.</p>
                </button>
              </div>
              {saving && (
                <div className="flex items-center gap-2 text-sm text-slate-500">
                  <Loader2 size={15} className="animate-spin" /> Saving course…
                </div>
              )}
            </CardContent>
          </Card>

          <Button variant="outline" className="rounded-2xl" onClick={() => setStep("structure")}>
            <ChevronLeft size={15} className="mr-1" /> Back
          </Button>
        </div>
      )}
    </div>
  );
}


const simplePageFeatures = {
  Assessments: [
    { icon: ClipboardCheck, label: "Lesson Quizzes", desc: "Per-slide quizzes auto-generated by AI" },
    { icon: FileText,       label: "Unit Tests",      desc: "End-of-unit summative tests" },
    { icon: Target,         label: "Module Exams",    desc: "Graded exams after each module" },
    { icon: Award,          label: "Final Exams",     desc: "Course-completion certification exams" },
  ],
  Payments: [
    { icon: CreditCard,  label: "Mobile Money", desc: "MTN, Vodafone, AirtelTigo MoMo" },
    { icon: Wallet,      label: "Card Payments",desc: "Visa, Mastercard via Paystack" },
    { icon: FileText,    label: "Invoices",     desc: "Automated receipts and invoices" },
    { icon: Users,       label: "Scholarships", desc: "Coupons and waiver management" },
  ],
  Certificates: [
    { icon: Award,       label: "PDF Certificates", desc: "Institution-grade A4 landscape design" },
    { icon: CheckCircle2,label: "Certificate ID",   desc: "Unique verifiable certificate codes" },
    { icon: Star,        label: "Grade Bands",      desc: "Distinction, Merit, Pass" },
    { icon: Download,    label: "One-click Download",desc: "Print-quality PDF generation" },
  ],
  Reports: [
    { icon: BarChart3,   label: "Enrollment Trends",   desc: "New signups and retention rates" },
    { icon: TrendingUp,  label: "Revenue Analytics",   desc: "Monthly and per-course revenue" },
    { icon: Users,       label: "Student Progress",    desc: "Completion rates and scores" },
    { icon: Award,       label: "Certificate Reports", desc: "Issued, pending, and failed exams" },
  ],
};

function SimplePage({ title, Icon, text, page }) {
  const features = simplePageFeatures[page];
  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-black">{title}</h2>
        <p className="text-slate-500 mt-1">{text}</p>
      </div>
      {features && (
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {features.map((f, i) => {
            const FIcon = f.icon;
            return (
              <motion.div key={f.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                <Card className="rounded-3xl border-slate-200 hover:shadow-md transition-shadow">
                  <CardContent className="p-5">
                    <div className="h-10 w-10 rounded-2xl bg-slate-100 grid place-items-center mb-4">
                      <FIcon size={18} className="text-slate-700" />
                    </div>
                    <p className="font-black text-base">{f.label}</p>
                    <p className="text-sm text-slate-500 mt-1 leading-snug">{f.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
      <Card className="rounded-3xl border-dashed border-2 border-slate-200 bg-slate-50/50">
        <CardContent className="p-10 flex flex-col items-center text-center">
          <div className="h-14 w-14 rounded-2xl bg-white border border-slate-200 shadow-sm grid place-items-center mb-4">
            <Icon size={26} className="text-slate-400" />
          </div>
          <p className="font-black text-lg text-slate-700 mb-1">{title} — Coming Soon</p>
          <p className="text-slate-400 text-sm max-w-sm">
            This module is under active development. Check back in the next update.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

function PageContent({ page }) {
  if (page === "Admin") return <Admin />;
  if (page === "Course Builder") return <CourseBuilder />;
  if (page === "AI Lesson Player") return <LessonPlayer />;
  if (page === "Assessments") {
    return (
      <SimplePage page="Assessments"
        title="Assessments"
        Icon={ClipboardCheck}
        text="Create lesson quizzes, unit tests, module exams, final exams, assignments, projects, objective tests, essays, and AI-marked scenario-based questions."
      />
    );
  }
  if (page === "Payments") {
    return (
      <SimplePage page="Payments"
        title="Payments"
        Icon={Wallet}
        text="Manage Mobile Money, cards, Paystack, Flutterwave, Hubtel, invoices, receipts, scholarships, coupons, failed payments, and parent or sponsor payments."
      />
    );
  }
  if (page === "Certificates") {
    return (
      <SimplePage page="Certificates"
        title="Certificates"
        Icon={Award}
        text="Generate verified PDF certificates with student name, course title, grade, completion date, certificate ID, QR code, and digital signature."
      />
    );
  }
  if (page === "Reports") {
    return (
      <SimplePage page="Reports"
        title="Reports and Analytics"
        Icon={BarChart3}
        text="Track progress, course performance, tutor performance, revenue, completion rate, dropout rate, assessment scores, certificates issued, and export reports."
      />
    );
  }
  return <Dashboard />;
}

// ── Student Portal Shell — completely separate from admin ──────────────────
function StudentShell({ onExit }) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      {/* Minimal student-portal top bar */}
      <div className="sticky top-0 z-20 bg-white border-b border-slate-100 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 text-white grid place-items-center font-black text-xs shadow-sm shadow-blue-500/30">
            DL
          </div>
          <div>
            <span className="font-black text-sm text-slate-900">DasLearn</span>
            <span className="text-slate-300 mx-1.5">·</span>
            <span className="text-xs text-slate-500 font-medium">Student Portal</span>
          </div>
        </div>
        <button type="button" onClick={onExit}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-700 font-medium transition">
          <Globe size={13} /> Back to website
        </button>
      </div>
      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-6">
        <Student onExit={onExit} />
      </div>
    </div>
  );
}

export default function App() {
  const [role, setRole] = useState(null); // null | "admin" | "student"
  const [page, setPage] = useState("Home");
  const [open, setOpen] = useState(false);
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    seedIfEmpty().then(() => setDbReady(true));
  }, []);

  if (!role) {
    return (
      <LandingPage
        onEnter={(target) => {
          if (target === "student") { setRole("student"); }
          else { setRole("admin"); }
        }}
      />
    );
  }

  if (!dbReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <p className="text-slate-400 text-sm animate-pulse">Loading DasLearn…</p>
      </div>
    );
  }

  // ── Student portal — own fullscreen shell, no admin sidebar/topbar ──
  if (role === "student") {
    return <StudentShell onExit={() => setRole(null)} />;
  }

  // ── Admin portal ──────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950 lg:grid lg:grid-cols-[288px_1fr]">
      <Sidebar page={page} setPage={setPage} open={open} setOpen={setOpen} onExitToLanding={() => setRole(null)} />
      <main className="min-w-0">
        <Topbar setOpen={setOpen} page={page} />
        <div className="p-4 lg:p-8 max-w-7xl mx-auto">
          <PageContent page={page} />
        </div>
      </main>
    </div>
  );
}

import React, { useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import {
  GraduationCap,
  BookOpen,
  Award,
  Users,
  Headphones,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Star,
  Globe,
  ShieldCheck,
  BarChart3,
  Play,
  ChevronDown,
  Menu,
  X,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const stats = [
  { value: "12,480+", label: "Active Students" },
  { value: "186", label: "Published Courses" },
  { value: "4,920+", label: "Certificates Issued" },
  { value: "98%", label: "Satisfaction Rate" },
];

const features = [
  {
    icon: Sparkles,
    title: "AI-Powered Courses",
    description:
      "Our AI generates complete course structures — modules, units, lessons, slides, quizzes, and narration scripts — in seconds.",
    color: "bg-violet-50 text-violet-600",
  },
  {
    icon: Headphones,
    title: "Audio Tutor",
    description:
      "No video lectures. Every lesson is delivered through beautifully designed slides with an AI audio narrator guiding each concept.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: BookOpen,
    title: "Structured Learning Paths",
    description:
      "Diploma, Certificate, and Foundation programmes with structured modules, unit tests, module exams, and a final assessment.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Award,
    title: "Verified Certificates",
    description:
      "Earn institution-grade PDF certificates with QR codes, digital signatures, and a unique certificate ID upon completion.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: BarChart3,
    title: "Institutional Dashboards",
    description:
      "Full admin, tutor, and student dashboards with real-time analytics on progress, revenue, and course performance.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payments",
    description:
      "Accept Mobile Money, cards, Paystack, Flutterwave, and Hubtel. Manage scholarships, coupons, and sponsor payments.",
    color: "bg-sky-50 text-sky-600",
  },
];

const programmes = [
  {
    badge: "Diploma",
    badgeColor: "bg-violet-100 text-violet-700",
    title: "Diploma in School Administration",
    modules: 8,
    lessons: 96,
    duration: "12 months",
    price: "GH₵450",
    rating: 4.9,
    students: 1240,
  },
  {
    badge: "Certificate",
    badgeColor: "bg-blue-100 text-blue-700",
    title: "Certificate in AI for Teachers",
    modules: 6,
    lessons: 72,
    duration: "6 months",
    price: "GH₵300",
    rating: 4.8,
    students: 870,
    featured: true,
  },
  {
    badge: "Foundation",
    badgeColor: "bg-emerald-100 text-emerald-700",
    title: "Professional Computing Foundations",
    modules: 10,
    lessons: 120,
    duration: "9 months",
    price: "GH₵520",
    rating: 4.7,
    students: 430,
  },
];

const testimonials = [
  {
    name: "Abena Mensah",
    role: "School Administrator, Kumasi",
    text: "DasLearn completely transformed how I manage my school. The diploma programme was practical, clear, and I could study at my own pace.",
    rating: 5,
    initials: "AM",
    color: "bg-violet-200 text-violet-900",
  },
  {
    name: "Kofi Asante",
    role: "Primary School Teacher, Accra",
    text: "The AI audio tutor made every lesson feel like a one-on-one session. I earned my certificate in 5 months working around my teaching schedule.",
    rating: 5,
    initials: "KA",
    color: "bg-blue-200 text-blue-900",
  },
  {
    name: "Efua Darko",
    role: "IT Coordinator, Takoradi",
    text: "The computing foundations course was excellent. The slides are well-structured and the quizzes really helped me retain the content.",
    rating: 5,
    initials: "ED",
    color: "bg-emerald-200 text-emerald-900",
  },
];

const faqs = [
  {
    q: "Do I need to watch videos?",
    a: "No. DasLearn uses interactive slides with an AI audio narrator instead of video lectures, so you can learn comfortably on any device and bandwidth.",
  },
  {
    q: "How are assessments delivered?",
    a: "Each lesson has a short quiz, each unit has a test, each module has an exam, and there is a comprehensive final assessment before certification.",
  },
  {
    q: "Are the certificates recognised?",
    a: "Our certificates carry a unique ID, QR code, and digital signature. They are issued at the institutional level and verifiable online.",
  },
  {
    q: "How do I pay for a programme?",
    a: "We accept Mobile Money (MTN, Vodafone, AirtelTigo), Visa/Mastercard, Paystack, and Flutterwave. Instalment plans and scholarships are available.",
  },
  {
    q: "Can institutions enrol employees in bulk?",
    a: "Yes. Our institutional portal allows HR or admin teams to enrol, track, and report on all employees from a single dashboard.",
  },
];

function Navbar({ onEnter }) {
  const [open, setOpen] = useState(false);
  const links = ["Programmes", "Features", "Testimonials", "FAQ", "Contact"];
  return (
    <nav className="fixed top-0 inset-x-0 z-50 bg-white/80 backdrop-blur border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-2xl bg-slate-950 text-white grid place-items-center font-black text-sm">
            DL
          </div>
          <span className="font-black text-lg tracking-tight">DasLearn Virtual Uni</span>
        </div>

        <ul className="hidden lg:flex items-center gap-6">
          {links.map((link) => (
            <li key={link}>
              <a
                href={`#${link.toLowerCase()}`}
                className="text-sm text-slate-600 hover:text-slate-950 transition"
              >
                {link}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            className="hidden lg:flex rounded-2xl"
            onClick={() => onEnter("student")}
          >
            Student Portal
          </Button>
          <Button className="rounded-2xl hidden lg:flex" onClick={() => onEnter("admin")}>
            Get Started <ArrowRight size={16} className="ml-1" />
          </Button>
          <button
            type="button"
            className="lg:hidden"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-white border-t border-slate-100 px-4 py-4 space-y-3">
          {links.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-700 py-2"
            >
              {link}
            </a>
          ))}
          <Button className="w-full rounded-2xl mt-2" onClick={() => onEnter("admin")}>
            Get Started
          </Button>
          <Button variant="outline" className="w-full rounded-2xl" onClick={() => onEnter("student")}>
            Student Portal
          </Button>
        </div>
      )}
    </nav>
  );
}

function Hero({ onEnter }) {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden bg-slate-950 text-white pt-16">
      {/* background grid */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: "linear-gradient(#fff 1px,transparent 1px),linear-gradient(90deg,#fff 1px,transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      {/* glow blobs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-violet-600 rounded-full opacity-20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600 rounded-full opacity-20 blur-[120px] pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 lg:px-8 py-24 grid lg:grid-cols-2 gap-16 items-center">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/20 px-4 py-2 text-sm mb-6">
            <Sparkles size={15} className="text-violet-400" /> Ghana's First AI-Powered Virtual University
          </div>
          <h1 className="text-5xl lg:text-7xl font-black leading-[1.05] tracking-tight">
            Learn Smarter.<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400">
              Earn Certified.
            </span>
          </h1>
          <p className="mt-6 text-slate-300 text-xl leading-relaxed max-w-lg">
            DasLearn Virtual Uni delivers diploma and certificate programmes through AI-generated slides, audio narration, smart quizzes, and institution-grade certificates — no video lectures required.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button
              onClick={() => onEnter("admin")}
              className="rounded-2xl bg-white text-slate-950 hover:bg-slate-100 text-base px-6 py-6 h-auto"
            >
              Explore Programmes <ArrowRight size={18} className="ml-2" />
            </Button>
            <Button
              variant="outline"
              onClick={() => onEnter("student")}
              className="rounded-2xl border-white/30 text-white hover:bg-white/10 text-base px-6 py-6 h-auto"
            >
              Student Portal <ArrowRight size={18} className="ml-2" />
            </Button>
          </div>

          <div className="mt-10 flex flex-wrap gap-6">
            {[
              "No video lectures",
              "Self-paced learning",
              "Mobile-friendly",
              "MoMo payments",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2 text-sm text-slate-300">
                <CheckCircle2 size={16} className="text-emerald-400" /> {item}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="relative"
        >
          <div className="relative rounded-[2rem] overflow-hidden h-[520px]">
            <img
              src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1000&auto=format&fit=crop&q=80"
              alt="Students learning at DasLearn Virtual Uni"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

            {/* floating institution badge */}
            <div className="absolute top-5 left-5 flex items-center gap-2 rounded-full bg-white/10 backdrop-blur border border-white/20 px-4 py-2">
              <GraduationCap size={15} className="text-violet-300" />
              <span className="text-white text-xs font-semibold">DasLearn Virtual Uni</span>
            </div>

            {/* floating stat chips */}
            <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3">
              {[
                { value: "12,480+", label: "Active Students", icon: Users },
                { value: "4,920+", label: "Certificates Issued", icon: Award },
                { value: "186", label: "Live Courses", icon: BookOpen },
                { value: "98%", label: "Satisfaction Rate", icon: Star },
              ].map(({ value, label, icon: Icon }) => (
                <div key={label} className="rounded-2xl bg-white/10 backdrop-blur border border-white/20 px-4 py-3 flex items-center gap-3">
                  <Icon size={18} className="text-violet-300 shrink-0" />
                  <div>
                    <p className="text-white font-black text-lg leading-none">{value}</p>
                    <p className="text-white/60 text-xs mt-0.5">{label}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      <a href="#stats" className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce text-white/50">
        <ChevronDown size={28} />
      </a>
    </section>
  );
}

function StatsBar() {
  return (
    <section id="stats" className="bg-slate-950 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 grid grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="text-center text-white"
          >
            <p className="text-4xl lg:text-5xl font-black">{stat.value}</p>
            <p className="text-slate-400 text-sm mt-2">{stat.label}</p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm mb-4">
            <Sparkles size={14} /> Why DasLearn?
          </div>
          <h2 className="text-4xl lg:text-5xl font-black">Everything you need to learn and grow</h2>
          <p className="text-slate-500 mt-4 max-w-xl mx-auto text-lg">
            A complete virtual university platform built for African learners, institutions, and professionals.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
              >
                <Card className="rounded-3xl border-slate-100 hover:shadow-md transition h-full">
                  <CardContent className="p-6">
                    <div className={`h-12 w-12 rounded-2xl ${feature.color} grid place-items-center mb-4`}>
                      <Icon size={22} />
                    </div>
                    <h3 className="font-black text-lg">{feature.title}</h3>
                    <p className="text-slate-500 text-sm mt-2 leading-relaxed">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Programmes({ onEnter }) {
  return (
    <section id="programmes" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-4 py-2 text-sm mb-4">
            <BookOpen size={14} /> Our Programmes
          </div>
          <h2 className="text-4xl lg:text-5xl font-black">Popular Programmes</h2>
          <p className="text-slate-500 mt-4 max-w-lg mx-auto text-lg">
            Flexible, self-paced, and designed for working professionals.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {programmes.map((prog, i) => (
            <motion.div
              key={prog.title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="relative"
            >
              {prog.featured && (
                <div className="absolute -top-3 left-6 z-10 bg-violet-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  Most Popular
                </div>
              )}
              <Card className={`rounded-3xl h-full ${prog.featured ? "border-violet-300 shadow-lg shadow-violet-100" : "border-slate-200"}`}>
                <div className={`h-36 rounded-t-3xl bg-gradient-to-br ${prog.featured ? "from-violet-700 to-blue-700" : "from-slate-700 to-slate-500"}`} />
                <CardContent className="p-6">
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${prog.badgeColor}`}>
                    {prog.badge}
                  </span>
                  <h3 className="font-black text-lg mt-3 leading-snug">{prog.title}</h3>
                  <div className="flex items-center gap-1 mt-2">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        size={13}
                        className={j < Math.floor(prog.rating) ? "text-amber-400 fill-amber-400" : "text-slate-200 fill-slate-200"}
                      />
                    ))}
                    <span className="text-xs text-slate-500 ml-1">{prog.rating} ({prog.students.toLocaleString()} students)</span>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      { label: "Modules", val: prog.modules },
                      { label: "Lessons", val: prog.lessons },
                      { label: "Duration", val: prog.duration },
                    ].map((item) => (
                      <div key={item.label} className="rounded-2xl bg-slate-50 py-2">
                        <p className="font-black text-sm">{item.val}</p>
                        <p className="text-xs text-slate-400">{item.label}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-5 flex items-center justify-between">
                    <p className="text-2xl font-black">{prog.price}</p>
                    <Button
                      onClick={() => onEnter("student")}
                      className={`rounded-2xl ${prog.featured ? "bg-violet-600 hover:bg-violet-700 text-white" : ""}`}
                    >
                      Enrol Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <div className="text-center mt-10">
          <Button variant="outline" onClick={() => onEnter("student")} className="rounded-2xl">
            View All Programmes <ArrowRight size={16} className="ml-2" />
          </Button>
        </div>
      </div>
    </section>
  );
}

function Testimonials() {
  return (
    <section id="testimonials" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm mb-4">
            <Star size={14} className="fill-amber-400 text-amber-400" /> Student Stories
          </div>
          <h2 className="text-4xl lg:text-5xl font-black">What our students say</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="rounded-3xl border-slate-100 h-full">
                <CardContent className="p-6 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-1 mb-4">
                      {Array.from({ length: t.rating }).map((_, j) => (
                        <Star key={j} size={14} className="fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-slate-700 leading-relaxed">"{t.text}"</p>
                  </div>
                  <div className="flex items-center gap-3 mt-6">
                    <div className={`h-10 w-10 rounded-2xl ${t.color} font-bold text-sm grid place-items-center`}>
                      {t.initials}
                    </div>
                    <div>
                      <p className="font-bold text-sm">{t.name}</p>
                      <p className="text-xs text-slate-500">{t.role}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function FAQ() {
  const [open, setOpen] = useState(null);
  return (
    <section id="faq" className="py-24 bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl lg:text-5xl font-black">Frequently Asked Questions</h2>
          <p className="text-slate-500 mt-4">Everything you need to know before enrolling.</p>
        </div>

        <div className="space-y-3">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
            >
              <button
                type="button"
                onClick={() => setOpen(open === i ? null : i)}
                className="w-full text-left rounded-2xl bg-white border border-slate-200 px-6 py-5 flex items-center justify-between hover:border-slate-300 transition"
              >
                <span className="font-semibold pr-4">{faq.q}</span>
                <ChevronDown
                  size={18}
                  className={`shrink-0 text-slate-400 transition-transform ${open === i ? "rotate-180" : ""}`}
                />
              </button>
              {open === i && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="px-6 py-4 text-slate-600 text-sm leading-relaxed bg-white rounded-b-2xl border border-t-0 border-slate-200"
                >
                  {faq.a}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTA({ onEnter }) {
  return (
    <section className="py-24 bg-slate-950 text-white">
      <div className="max-w-4xl mx-auto px-4 lg:px-8 text-center">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm mb-6">
            <GraduationCap size={15} /> Start your journey today
          </div>
          <h2 className="text-4xl lg:text-6xl font-black leading-tight">
            Ready to earn your <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-blue-400">certificate?</span>
          </h2>
          <p className="text-slate-300 mt-6 text-lg max-w-xl mx-auto">
            Join over 12,000 students already learning on DasLearn Virtual Uni. Enrol today and study at your own pace.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button
              onClick={() => onEnter("student")}
              className="rounded-2xl bg-white text-slate-950 hover:bg-slate-100 text-base px-8 py-6 h-auto"
            >
              Enrol Now <ArrowRight size={18} className="ml-2" />
            </Button>
            <Button
              variant="outline"
              onClick={() => onEnter("admin")}
              className="rounded-2xl border-white/30 text-white hover:bg-white/10 text-base px-8 py-6 h-auto"
            >
              Talk to an Advisor
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section id="contact" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-16 items-start">
        <div>
          <h2 className="text-4xl font-black">Get in Touch</h2>
          <p className="text-slate-500 mt-4 text-lg">
            Have questions about admissions, programmes, or institutional partnerships? We're here to help.
          </p>
          <div className="mt-8 space-y-4">
            {[
              { icon: MapPin, text: "Accra, Ghana — serving students nationwide" },
              { icon: Mail, text: "admissions@daslearn.edu.gh" },
              { icon: Phone, text: "+233 (0) 30 000 0000" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-slate-600">
                <div className="h-10 w-10 rounded-2xl bg-slate-100 grid place-items-center shrink-0">
                  <Icon size={18} />
                </div>
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>

        <Card className="rounded-3xl border-slate-200">
          <CardContent className="p-8 space-y-4">
            <h3 className="font-black text-xl">Send us a message</h3>
            {[
              { label: "Full Name", type: "text", placeholder: "Your full name" },
              { label: "Email Address", type: "email", placeholder: "you@example.com" },
              { label: "Phone Number", type: "tel", placeholder: "+233 XX XXX XXXX" },
            ].map((field) => (
              <label key={field.label} className="block space-y-1">
                <span className="text-sm font-semibold">{field.label}</span>
                <input
                  type={field.type}
                  placeholder={field.placeholder}
                  className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300 text-sm"
                />
              </label>
            ))}
            <label className="block space-y-1">
              <span className="text-sm font-semibold">Message</span>
              <textarea
                rows={4}
                placeholder="How can we help you?"
                className="w-full rounded-2xl border border-slate-200 px-4 py-3 outline-none focus:ring-2 focus:ring-slate-300 text-sm resize-none"
              />
            </label>
            <Button className="w-full rounded-2xl">Send Message</Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Footer({ onEnter }) {
  return (
    <footer className="bg-slate-950 text-slate-400 py-12">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="grid md:grid-cols-4 gap-8 pb-10 border-b border-white/10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-2xl bg-white text-slate-950 grid place-items-center font-black text-sm">
                DL
              </div>
              <span className="text-white font-black text-lg">DasLearn Virtual Uni</span>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              Ghana's AI-powered virtual university delivering world-class education through slides, audio tutoring, and smart assessments.
            </p>
          </div>
          <div>
            <p className="text-white font-bold mb-3">Platform</p>
            <ul className="space-y-2 text-sm">
              {["Programmes", "AI Course Builder", "Audio Tutor", "Certificates", "Payments"].map((item) => (
                <li key={item}>
                  <button type="button" onClick={() => onEnter(item === "Programmes" ? "student" : "admin")} className="hover:text-white transition">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-white font-bold mb-3">Institution</p>
            <ul className="space-y-2 text-sm">
              {["Admin Dashboard", "Tutor Portal", "Bulk Enrolment", "Reports & Analytics", "Support"].map((item) => (
                <li key={item}>
                  <button type="button" onClick={() => onEnter("admin")} className="hover:text-white transition">
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <p>© 2026 DasLearn Virtual Uni. All rights reserved.</p>
          <div className="flex gap-6">
            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((item) => (
              <button key={item} type="button" className="hover:text-white transition">
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage({ onEnter }) {
  return (
    <div className="font-sans antialiased">
      <Navbar onEnter={onEnter} />
      <Hero onEnter={onEnter} />
      <StatsBar />
      <Features />
      <Programmes onEnter={onEnter} />
      <Testimonials />
      <FAQ />
      <CTA onEnter={onEnter} />
      <Contact />
      <Footer onEnter={onEnter} />
    </div>
  );
}

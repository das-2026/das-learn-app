import React from "react";
import { motion } from "framer-motion";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  BookOpen,
  Wallet,
  Award,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  UserPlus,
  FilePlus,
  CreditCard,
  Star,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useDashboardKpis, useActivity, useCourses } from "./db/hooks";

const enrollmentData = [
  { month: "Nov", students: 820 },
  { month: "Dec", students: 940 },
  { month: "Jan", students: 1080 },
  { month: "Feb", students: 1250 },
  { month: "Mar", students: 1190 },
  { month: "Apr", students: 1480 },
];

const revenueData = [
  { month: "Nov", revenue: 18400 },
  { month: "Dec", revenue: 22100 },
  { month: "Jan", revenue: 27600 },
  { month: "Feb", revenue: 31200 },
  { month: "Mar", revenue: 29800 },
  { month: "Apr", revenue: 38500 },
];

const kpis = [
  {
    label: "Active Students",
    value: "12,480",
    change: "+18%",
    up: true,
    icon: Users,
    color: "bg-blue-50 text-blue-600",
  },
  {
    label: "Published Courses",
    value: "186",
    change: "+6%",
    up: true,
    icon: BookOpen,
    color: "bg-violet-50 text-violet-600",
  },
  {
    label: "Monthly Revenue",
    value: "GH₵38.5K",
    change: "+29%",
    up: true,
    icon: Wallet,
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    label: "Certificates Issued",
    value: "4,920",
    change: "-3%",
    up: false,
    icon: Award,
    color: "bg-amber-50 text-amber-600",
  },
];

const recentActivity = [
  {
    type: "enroll",
    icon: UserPlus,
    color: "bg-blue-100 text-blue-600",
    message: "42 new students enrolled in Diploma in School Administration",
    time: "2 min ago",
  },
  {
    type: "course",
    icon: FilePlus,
    color: "bg-violet-100 text-violet-600",
    message: 'New course "Advanced Data Analysis" submitted for review',
    time: "14 min ago",
  },
  {
    type: "payment",
    icon: CreditCard,
    color: "bg-emerald-100 text-emerald-600",
    message: "GH₵4,200 payment batch processed via Mobile Money",
    time: "1 hr ago",
  },
  {
    type: "cert",
    icon: Award,
    color: "bg-amber-100 text-amber-600",
    message: "18 certificates auto-generated for Certificate in AI for Teachers",
    time: "3 hr ago",
  },
  {
    type: "alert",
    icon: AlertCircle,
    color: "bg-red-100 text-red-600",
    message: "5 learners failed module exam — flagged for tutor review",
    time: "5 hr ago",
  },
  {
    type: "complete",
    icon: CheckCircle2,
    color: "bg-green-100 text-green-600",
    message: "Professional Computing Foundations published successfully",
    time: "Yesterday",
  },
];

const topCourses = [
  {
    title: "Diploma in School Administration",
    students: 1240,
    completion: 78,
    revenue: "GH₵55.8K",
    rating: 4.9,
  },
  {
    title: "Certificate in AI for Teachers",
    students: 870,
    completion: 61,
    revenue: "GH₵26.1K",
    rating: 4.7,
  },
  {
    title: "Professional Computing Foundations",
    students: 430,
    completion: 43,
    revenue: "GH₵22.4K",
    rating: 4.5,
  },
  {
    title: "Business Communication Skills",
    students: 380,
    completion: 55,
    revenue: "GH₵19.0K",
    rating: 4.6,
  },
];

const quickActions = [
  { label: "New Course", icon: FilePlus, color: "bg-violet-600" },
  { label: "Add Student", icon: UserPlus, color: "bg-blue-600" },
  { label: "Issue Certificate", icon: Award, color: "bg-amber-500" },
  { label: "View Reports", icon: TrendingUp, color: "bg-emerald-600" },
];

function KpiCard({ kpi, index }) {
  const Icon = kpi.icon;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.07 }}
    >
      <Card className="rounded-3xl border-slate-200">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className={`h-11 w-11 rounded-2xl grid place-items-center ${kpi.color}`}>
              <Icon size={20} />
            </div>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold rounded-full px-2 py-1 ${
                kpi.up
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {kpi.up ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
              {kpi.change}
            </span>
          </div>
          <p className="text-sm text-slate-500 mt-4">{kpi.label}</p>
          <h3 className="text-2xl font-black mt-1">{kpi.value}</h3>
        </CardContent>
      </Card>
    </motion.div>
  );
}

const CustomTooltip = ({ active, payload, label, prefix = "" }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-slate-950 text-white text-xs rounded-2xl px-3 py-2 shadow-lg">
        <p className="font-semibold">{label}</p>
        <p className="mt-1">
          {prefix}
          {payload[0].value.toLocaleString()}
        </p>
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const dbKpis = useDashboardKpis();
  const dbActivity = useActivity(6);
  const dbCourses = useCourses();

  const kpis = [
    { label: "Active Students",    value: dbKpis?.studentCount?.toLocaleString() ?? "…", change: "+18%", up: true,  icon: Users,    color: "bg-blue-50 text-blue-600" },
    { label: "Published Courses",  value: dbKpis?.courseCount?.toLocaleString()  ?? "…", change: "+6%",  up: true,  icon: BookOpen, color: "bg-violet-50 text-violet-600" },
    { label: "Total Revenue",      value: dbKpis?.revenue ? `GH₵${(dbKpis.revenue / 1000).toFixed(1)}K` : "…", change: "+29%", up: true, icon: Wallet, color: "bg-emerald-50 text-emerald-600" },
    { label: "Certificates Issued",value: dbKpis?.certCount?.toLocaleString()   ?? "…", change: "+12%", up: true,  icon: Award,    color: "bg-amber-50 text-amber-600" },
  ];

  const activityIconMap = {
    enroll:   { icon: UserPlus,     color: "bg-blue-100 text-blue-600" },
    course:   { icon: FilePlus,     color: "bg-violet-100 text-violet-600" },
    payment:  { icon: CreditCard,   color: "bg-emerald-100 text-emerald-600" },
    cert:     { icon: Award,        color: "bg-amber-100 text-amber-600" },
    alert:    { icon: AlertCircle,  color: "bg-red-100 text-red-600" },
    complete: { icon: CheckCircle2, color: "bg-green-100 text-green-600" },
  };

  function timeAgo(date) {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins} min ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} hr ago`;
    return `${Math.floor(hrs / 24)} days ago`;
  }

  const topCourses = [...dbCourses]
    .filter(c => c.status === "Published")
    .slice(0, 4)
    .map(c => ({
      title: c.title,
      students: c.students || 0,
      completion: c.progress || 0,
      revenue: `GH₵${((c.students || 0) * ((c.price ? parseInt(c.price.replace(/\D/g, "")) : 350) * 0.9) / 1000).toFixed(1)}K`,
      rating: 4.7,
    }));

  const today = new Date().toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-slate-500">{today}</p>
          <h2 className="text-3xl font-black mt-1">Dashboard Overview</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.label}
                type="button"
                className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2 text-sm font-semibold text-white transition hover:opacity-90 ${action.color}`}
              >
                <Icon size={15} />
                {action.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <KpiCard key={kpi.label} kpi={kpi} index={i} />
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Enrollment Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="rounded-3xl border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="font-black text-lg">Student Enrollments</h4>
                  <p className="text-sm text-slate-500 mt-0.5">Last 6 months</p>
                </div>
                <span className="text-xs font-semibold bg-blue-50 text-blue-700 rounded-full px-3 py-1">
                  +18% vs last period
                </span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={enrollmentData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="enrollGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f172a" stopOpacity={0.15} />
                      <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="students"
                    stroke="#0f172a"
                    strokeWidth={2.5}
                    fill="url(#enrollGrad)"
                    dot={{ fill: "#0f172a", r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        {/* Revenue Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="rounded-3xl border-slate-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="font-black text-lg">Monthly Revenue</h4>
                  <p className="text-sm text-slate-500 mt-0.5">Last 6 months (GH₵)</p>
                </div>
                <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 rounded-full px-3 py-1">
                  +29% vs last period
                </span>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={revenueData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip prefix="GH₵" />} />
                  <Bar dataKey="revenue" fill="#0f172a" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row: Top Courses + Recent Activity */}
      <div className="grid lg:grid-cols-[1fr_380px] gap-4">
        {/* Top Courses Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="rounded-3xl border-slate-200 h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h4 className="font-black text-lg">Top Performing Courses</h4>
                <Button variant="outline" className="rounded-2xl text-xs gap-1">
                  View All <ArrowRight size={13} />
                </Button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-100">
                      <th className="text-left pb-3 text-slate-500 font-medium">Course</th>
                      <th className="text-right pb-3 text-slate-500 font-medium">Students</th>
                      <th className="text-right pb-3 text-slate-500 font-medium hidden md:table-cell">
                        Completion
                      </th>
                      <th className="text-right pb-3 text-slate-500 font-medium">Revenue</th>
                      <th className="text-right pb-3 text-slate-500 font-medium hidden sm:table-cell">
                        Rating
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {topCourses.map((course) => (
                      <tr key={course.id ?? course.title} className="hover:bg-slate-50 transition">
                        <td className="py-3 pr-4 font-semibold max-w-[180px] truncate">
                          {course.title}
                        </td>
                        <td className="py-3 text-right text-slate-600">
                          {course.students.toLocaleString()}
                        </td>
                        <td className="py-3 text-right hidden md:table-cell">
                          <div className="flex items-center justify-end gap-2">
                            <div className="w-20 h-2 bg-slate-100 rounded-full">
                              <div
                                className="h-2 bg-slate-950 rounded-full"
                                style={{ width: `${course.completion}%` }}
                              />
                            </div>
                            <span className="text-slate-500 text-xs w-8">
                              {course.completion}%
                            </span>
                          </div>
                        </td>
                        <td className="py-3 text-right font-semibold text-emerald-700">
                          {course.revenue}
                        </td>
                        <td className="py-3 text-right hidden sm:table-cell">
                          <span className="inline-flex items-center gap-1 text-amber-500 font-semibold">
                            <Star size={13} fill="currentColor" />
                            {course.rating}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="rounded-3xl border-slate-200 h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h4 className="font-black text-lg">Recent Activity</h4>
                <Clock size={16} className="text-slate-400" />
              </div>
              <div className="space-y-4">
                {dbActivity.map((item, i) => {
                  const meta = activityIconMap[item.type] || activityIconMap.complete;
                  const Icon = meta.icon;
                  return (
                    <div key={item.id ?? i} className="flex gap-3">
                      <div className={`h-9 w-9 shrink-0 rounded-2xl grid place-items-center ${meta.color}`}>
                        <Icon size={15} />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm leading-snug">{item.message}</p>
                        <p className="text-xs text-slate-400 mt-1">{timeAgo(item.createdAt)}</p>
                      </div>
                    </div>
                  );
                })}
                {dbActivity.length === 0 && <p className="text-slate-400 text-sm">No recent activity.</p>}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

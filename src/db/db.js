import Dexie from "dexie";

export const db = new Dexie("DasLearnDB");

db.version(1).stores({
  courses:      "++id, title, level, status, createdAt",
  students:     "++id, name, email, status, joinedAt",
  enrollments:  "++id, studentId, courseId, status, enrolledAt",
  payments:     "++id, studentId, courseId, method, status, createdAt",
  certificates: "++id, studentId, courseId, certificateCode, issuedAt",
  assessments:  "++id, studentId, courseId, type, completedAt",
  activity:     "++id, type, createdAt",
});

// version 2 — adds courseContent for pre-generated lesson slides, quizzes & final tests
db.version(2).stores({
  courses:       "++id, title, level, status, createdAt",
  students:      "++id, name, email, status, joinedAt",
  enrollments:   "++id, studentId, courseId, status, enrolledAt",
  payments:      "++id, studentId, courseId, method, status, createdAt",
  certificates:  "++id, studentId, courseId, certificateCode, issuedAt",
  assessments:   "++id, studentId, courseId, type, completedAt",
  activity:      "++id, type, createdAt",
  courseContent: "++id, courseId, type",             // type: "lesson" | "test"
});

// ─── Seed helpers ────────────────────────────────────────────────────────────

const SEED_KEY = "daslearn_seeded_v1";

export async function seedIfEmpty() {
  if (localStorage.getItem(SEED_KEY)) return;

  await db.transaction("rw", db.courses, db.students, db.enrollments, db.payments, db.certificates, db.assessments, db.activity, async () => {

    // ── Courses ──────────────────────────────────────────────────────────────
    const courseIds = await db.courses.bulkAdd([
      { title: "Diploma in School Administration", level: "Diploma",     modules: 8,  lessons: 96,  price: "GH₵450", status: "Published", students: 1240, progress: 72, overview: "A comprehensive diploma covering school governance, staff management, finances, and leadership.", createdAt: new Date("2025-09-01") },
      { title: "Certificate in AI for Teachers",   level: "Certificate", modules: 6,  lessons: 72,  price: "GH₵300", status: "Published", students: 870,  progress: 41, overview: "Equip educators with practical AI tools to enhance classroom delivery and assessment.", createdAt: new Date("2025-10-15") },
      { title: "Professional Computing Foundations", level: "Foundation", modules: 10, lessons: 120, price: "GH₵520", status: "Published", students: 430,  progress: 18, overview: "Build a solid foundation in computing, programming, data management, and digital literacy.", createdAt: new Date("2025-11-20") },
      { title: "Business Communication Skills",    level: "Certificate", modules: 5,  lessons: 60,  price: "GH₵250", status: "Published", students: 380,  progress: 55, overview: "Develop professional written and verbal communication skills for the modern workplace.", createdAt: new Date("2026-01-10") },
      { title: "Early Childhood Education",        level: "Diploma",     modules: 9,  lessons: 108, price: "GH₵480", status: "Published", students: 290,  progress: 30, overview: "Prepare early childhood practitioners with evidence-based pedagogy and child development theory.", createdAt: new Date("2026-02-05") },
    ], { allKeys: true });

    // ── Students ─────────────────────────────────────────────────────────────
    const studentIds = await db.students.bulkAdd([
      { name: "Abena Mensah",    email: "abena@example.com",   phone: "+233244000001", status: "Active",    joinedAt: new Date("2025-09-05") },
      { name: "Kofi Asante",     email: "kofi@example.com",    phone: "+233244000002", status: "Active",    joinedAt: new Date("2025-10-12") },
      { name: "Efua Darko",      email: "efua@example.com",    phone: "+233244000003", status: "Active",    joinedAt: new Date("2025-11-01") },
      { name: "Kwame Boateng",   email: "kwame@example.com",   phone: "+233244000004", status: "Active",    joinedAt: new Date("2025-11-20") },
      { name: "Adwoa Frimpong",  email: "adwoa@example.com",   phone: "+233244000005", status: "Suspended", joinedAt: new Date("2025-12-03") },
      { name: "Yaw Ofori",       email: "yaw@example.com",     phone: "+233244000006", status: "Active",    joinedAt: new Date("2026-01-08") },
      { name: "Akosua Tetteh",   email: "akosua@example.com",  phone: "+233244000007", status: "Active",    joinedAt: new Date("2026-01-15") },
      { name: "Nana Adjei",      email: "nana@example.com",    phone: "+233244000008", status: "Active",    joinedAt: new Date("2026-02-01") },
      { name: "Ama Owusu",       email: "ama@example.com",     phone: "+233244000009", status: "Active",    joinedAt: new Date("2026-02-20") },
      { name: "Kojo Mensah",     email: "kojo@example.com",    phone: "+233244000010", status: "Active",    joinedAt: new Date("2026-03-10") },
    ], { allKeys: true });

    // ── Enrollments ───────────────────────────────────────────────────────────
    const enrollmentData = [];
    for (let i = 0; i < studentIds.length; i++) {
      const sId = studentIds[i];
      const cId = courseIds[i % courseIds.length];
      enrollmentData.push({ studentId: sId, courseId: cId, progress: Math.floor(Math.random() * 80) + 10, status: "Active", enrolledAt: new Date(2026, 0, i + 1), completedAt: null });
      if (i < 4) {
        const cId2 = courseIds[(i + 1) % courseIds.length];
        enrollmentData.push({ studentId: sId, courseId: cId2, progress: 100, status: "Completed", enrolledAt: new Date(2025, 9, i + 1), completedAt: new Date(2026, 2, i + 1) });
      }
    }
    await db.enrollments.bulkAdd(enrollmentData);

    // ── Payments ──────────────────────────────────────────────────────────────
    const methods = ["Mobile Money", "Visa Card", "Paystack", "Flutterwave"];
    const payStatuses = ["Paid", "Paid", "Paid", "Pending", "Failed"];
    const payData = [];
    for (let i = 0; i < studentIds.length; i++) {
      payData.push({
        studentId: studentIds[i],
        courseId: courseIds[i % courseIds.length],
        amount: [300, 450, 250, 480, 520][i % 5],
        currency: "GH₵",
        method: methods[i % methods.length],
        status: payStatuses[i % payStatuses.length],
        reference: `TXN-${Date.now()}-${i}`,
        createdAt: new Date(2026, 0, i + 2),
      });
    }
    await db.payments.bulkAdd(payData);

    // ── Certificates ──────────────────────────────────────────────────────────
    const certData = [];
    for (let i = 0; i < 4; i++) {
      certData.push({
        studentId: studentIds[i],
        courseId: courseIds[(i + 1) % courseIds.length],
        certificateCode: `DL-${2026}-${String(i + 1001).padStart(4, "0")}`,
        grade: ["Distinction", "Merit", "Pass", "Distinction"][i],
        issuedAt: new Date(2026, 2, i + 1),
      });
    }
    await db.certificates.bulkAdd(certData);

    // ── Assessments ───────────────────────────────────────────────────────────
    const types = ["quiz", "unit-test", "module-exam", "final-exam"];
    const assessData = [];
    for (let i = 0; i < 8; i++) {
      assessData.push({
        studentId: studentIds[i % studentIds.length],
        courseId: courseIds[i % courseIds.length],
        type: types[i % types.length],
        title: `${types[i % types.length].replace("-", " ")} — Module ${(i % 5) + 1}`,
        score: Math.floor(Math.random() * 30) + 60,
        maxScore: 100,
        completedAt: new Date(2026, 1, i + 1),
      });
    }
    await db.assessments.bulkAdd(assessData);

    // ── Activity feed ─────────────────────────────────────────────────────────
    await db.activity.bulkAdd([
      { type: "enroll",  message: "42 new students enrolled in Diploma in School Administration", createdAt: new Date() },
      { type: "course",  message: "Certificate in AI for Teachers published live",                createdAt: new Date(Date.now() - 14 * 60000) },
      { type: "payment", message: "GH₵4,200 payment batch processed via Mobile Money",            createdAt: new Date(Date.now() - 60 * 60000) },
      { type: "cert",    message: "18 certificates auto-generated for Certificate in AI for Teachers", createdAt: new Date(Date.now() - 3 * 3600000) },
      { type: "alert",   message: "5 learners failed module exam — flagged for tutor review",     createdAt: new Date(Date.now() - 5 * 3600000) },
    ]);
  });

  localStorage.setItem(SEED_KEY, "1");
}

import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";

// ─── Courses ────────────────────────────────────────────────────────────────

export function useCourses() {
  return useLiveQuery(() => db.courses.orderBy("createdAt").reverse().toArray(), [], []);
}

export function useCourse(id) {
  return useLiveQuery(() => db.courses.get(id), [id]);
}

export async function addCourse(course) {
  const id = await db.courses.add({ ...course, createdAt: new Date() });
  await db.activity.add({
    type: "course",
    message: `"${course.title}" published live and is now available to students.`,
    createdAt: new Date(),
  });
  return id;
}

export async function updateCourse(id, changes) {
  return db.courses.update(id, changes);
}

export async function deleteCourse(id) {
  return db.courses.delete(id);
}

// ─── Students ────────────────────────────────────────────────────────────────

export function useStudents() {
  return useLiveQuery(() => db.students.orderBy("joinedAt").reverse().toArray(), [], []);
}

export function useStudentCount() {
  return useLiveQuery(() => db.students.where("status").equals("Active").count(), [], 0);
}

export async function addStudent(student) {
  const id = await db.students.add({ ...student, joinedAt: new Date() });
  await db.activity.add({
    type: "enroll",
    message: `New student "${student.name}" registered.`,
    createdAt: new Date(),
  });
  return id;
}

// ─── Enrollments ─────────────────────────────────────────────────────────────

export function useEnrollments() {
  return useLiveQuery(() => db.enrollments.toArray(), [], []);
}

export function useEnrollmentsByCourse(courseId) {
  return useLiveQuery(
    () => courseId ? db.enrollments.where("courseId").equals(courseId).toArray() : [],
    [courseId],
    []
  );
}

export function useEnrollmentsByStudent(studentId) {
  return useLiveQuery(
    () => studentId ? db.enrollments.where("studentId").equals(studentId).toArray() : [],
    [studentId],
    []
  );
}

export async function enroll(studentId, courseId) {
  const existing = await db.enrollments
    .where({ studentId, courseId })
    .first();
  if (existing) return existing.id;
  const id = await db.enrollments.add({
    studentId,
    courseId,
    progress: 0,
    status: "Active",
    enrolledAt: new Date(),
    completedAt: null,
  });
  await db.activity.add({
    type: "enroll",
    message: `Student #${studentId} enrolled in course #${courseId}.`,
    createdAt: new Date(),
  });
  return id;
}

export async function updateEnrollmentProgress(enrollmentId, progress) {
  const updates = { progress };
  if (progress >= 100) {
    updates.status = "Completed";
    updates.completedAt = new Date();
  }
  return db.enrollments.update(enrollmentId, updates);
}

// ─── Payments ────────────────────────────────────────────────────────────────

export function usePayments() {
  return useLiveQuery(() => db.payments.orderBy("createdAt").reverse().toArray(), [], []);
}

export function useRevenue() {
  return useLiveQuery(
    async () => {
      const paid = await db.payments.where("status").equals("Paid").toArray();
      return paid.reduce((sum, p) => sum + (p.amount || 0), 0);
    },
    [],
    0
  );
}

export async function addPayment(payment) {
  return db.payments.add({ ...payment, createdAt: new Date() });
}

// ─── Certificates ─────────────────────────────────────────────────────────────

export function useCertificates() {
  return useLiveQuery(() => db.certificates.orderBy("issuedAt").reverse().toArray(), [], []);
}

export function useCertificateCount() {
  return useLiveQuery(() => db.certificates.count(), [], 0);
}

export async function issueCertificate(studentId, courseId, grade) {
  const code = `DL-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
  const id = await db.certificates.add({ studentId, courseId, certificateCode: code, grade, issuedAt: new Date() });
  await db.activity.add({
    type: "cert",
    message: `Certificate ${code} issued with grade: ${grade}.`,
    createdAt: new Date(),
  });
  return id;
}

// ─── Assessments ─────────────────────────────────────────────────────────────

export function useAssessments() {
  return useLiveQuery(() => db.assessments.orderBy("completedAt").reverse().toArray(), [], []);
}

export async function submitAssessment(data) {
  return db.assessments.add({ ...data, completedAt: new Date() });
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export function useActivity(limit = 10) {
  return useLiveQuery(
    () => db.activity.orderBy("createdAt").reverse().limit(limit).toArray(),
    [limit],
    []
  );
}

// ─── Dashboard KPIs (live computed) ──────────────────────────────────────────

export function useDashboardKpis() {
  return useLiveQuery(async () => {
    const [studentCount, courseCount, revenue, certCount] = await Promise.all([
      db.students.where("status").equals("Active").count(),
      db.courses.where("status").equals("Published").count(),
      db.payments.where("status").equals("Paid").toArray().then(r => r.reduce((s, p) => s + (p.amount || 0), 0)),
      db.certificates.count(),
    ]);
    return { studentCount, courseCount, revenue, certCount };
  }, [], { studentCount: 0, courseCount: 0, revenue: 0, certCount: 0 });
}

// ─── Course Content (pre-generated slides, quizzes, tests) ───────────────────

/**
 * Save (upsert) pre-generated content for a course.
 * @param {number}      courseId
 * @param {"lesson"|"test"} type
 * @param {number|null} lessonNumber  – lesson number for slides/quiz; null for the final test
 * @param {object}      content       – the full JSON payload from OpenAI
 */
export async function saveCourseContent(courseId, type, lessonNumber, content) {
  const all = await db.courseContent.where("courseId").equals(courseId).toArray();
  const existing = all.find(r => r.type === type && r.lessonNumber === (lessonNumber ?? null));
  if (existing) {
    return db.courseContent.update(existing.id, { content, generatedAt: new Date() });
  }
  return db.courseContent.add({ courseId, type, lessonNumber: lessonNumber ?? null, content, generatedAt: new Date() });
}

/**
 * Retrieve pre-generated content for a course.
 * @returns {Promise<{content: object}|null>}
 */
export async function getCourseContent(courseId, type, lessonNumber = null) {
  const all = await db.courseContent.where("courseId").equals(courseId).toArray();
  return all.find(r => r.type === type && r.lessonNumber === lessonNumber) || null;
}

/** Check how many lessons have been pre-generated for a course. */
export async function getCourseContentStats(courseId) {
  const all = await db.courseContent.where("courseId").equals(courseId).toArray();
  return {
    lessons: all.filter(r => r.type === "lesson").length,
    hasTest:  all.some(r => r.type === "test"),
  };
}

import OpenAI from "openai";

const client = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true,
});

/**
 * Best-effort JSON repair for truncated OpenAI responses.
 * Closes any unclosed arrays/objects so JSON.parse has a chance.
 */
function repairJSON(raw) {
  let s = raw.trimEnd();
  // Remove trailing incomplete key-value (e.g. ,"key": or ,"key":"partial)
  s = s.replace(/,\s*"[^"]*"\s*:\s*"[^"]*$/, "");
  s = s.replace(/,\s*"[^"]*"\s*:\s*$/, "");
  s = s.replace(/,\s*"[^"]*"\s*$/, "");
  // Close any unclosed string
  const openStrings = (s.match(/(?<!\\)"/g) || []).length;
  if (openStrings % 2 !== 0) s += '"';
  // Balance brackets
  const opens = [...s].filter(c => c === "{" || c === "[");
  const closes = [...s].filter(c => c === "}" || c === "]");
  let depth = opens.length - closes.length;
  // Close in reverse order of opens
  const stack = [];
  for (const c of s) {
    if (c === "{") stack.push("}");
    else if (c === "[") stack.push("]");
    else if (c === "}" || c === "]") stack.pop();
  }
  while (stack.length) s += stack.pop();
  return s;
}

/**
 * Generate a full course structure using OpenAI.
 * @param {{ title: string, targetLearners: string, level: string, modules: string, unitsPerModule: string, slidesPerLesson: string }} params
 * @returns {Promise<object>} Parsed course structure
 */
export async function generateCourse({ title, targetLearners, level, modules, unitsPerModule, slidesPerLesson, syllabus }) {
  const hasSyllabus = !!syllabus?.trim();

  // When syllabus is provided, the AI derives structure from it; manual fields act as hints only
  const structureGuide = hasSyllabus
    ? `Syllabus (PRIMARY SOURCE — derive academic level, target audience, modules, units and lessons directly from this content):
${syllabus.trim().slice(0, 3000)}

Use the syllabus to determine:
- Academic level (e.g. Certificate, Diploma, Degree, Masters) based on the depth and terminology in the syllabus
- Target audience (who this content is for)
- Number of modules (group syllabus topics logically, aim for 6-10 well-defined modules)
- Units per module (based on syllabus sections, aim for 4-6 per module)
- 3-5 lessons per unit${targetLearners ? `\n\nInstructor hint — Target learners: ${targetLearners}` : ""}${level ? `\nInstructor hint — Preferred level label: ${level}` : ""}${modules ? `\nInstructor hint — Preferred module count: ${modules}` : ""}`
    : `Course details:
- Title: ${title}
- Target Learners: ${targetLearners || "General learners"}
- Academic Level: ${level || "Certificate"}
- Number of Modules: ${modules || 8}
- Units per Module: ${unitsPerModule || 6}
- Lessons per Unit: 4
- Slides per Lesson: ${slidesPerLesson || 10}`;  

  const prompt = `You are an expert instructional designer. Generate a complete course structure as valid JSON.

Course Title: "${title}"

${structureGuide}

Return ONLY a JSON object with this exact structure (no markdown, no extra text):
{
  "title": "string",
  "level": "string",
  "targetLearners": "string",
  "overview": "3-4 sentence course overview explaining what the course covers, why it matters, and what learners will be able to do.",
  "totalModules": number,
  "totalUnits": number,
  "totalLessons": number,
  "totalSlides": number,
  "learningOutcomes": ["outcome1", "outcome2", "outcome3", "outcome4", "outcome5"],
  "modules": [
    {
      "id": 1,
      "title": "Module title",
      "description": "Module description",
      "units": [
        {
          "id": 1,
          "title": "Unit title",
          "lessons": ["Lesson 1 title", "Lesson 2 title"]
        }
      ]
    }
  ],
  "assessmentPlan": {
    "quizzesPerLesson": 5,
    "unitTests": number,
    "moduleExams": number,
    "finalExam": true,
    "certificateAwarded": true
  }
}`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.7,
    max_tokens: 6000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0].message.content;
  try { return JSON.parse(content); } catch { return JSON.parse(repairJSON(content)); }
}

/**
 * Generate a full slide deck for a specific lesson.
 * @param {{ courseTitle: string, courseOverview: string, level: string, lessonNumber: number, totalLessons: number }} params
 * @returns {Promise<{ lessonTitle: string, learningObjective: string, slides: Array }>}
 */
export async function generateLesson({ courseTitle, courseOverview, level, lessonNumber, totalLessons, syllabus, slidesPerLesson = 10 }) {
  const stage =
    lessonNumber <= Math.ceil(totalLessons * 0.25) ? "introductory — cover foundational definitions, history and context" :
    lessonNumber <= Math.ceil(totalLessons * 0.5)  ? "intermediate — explore core theory, frameworks and models in depth" :
    lessonNumber <= Math.ceil(totalLessons * 0.75) ? "applied — use case studies, practical examples and real-world scenarios" :
    "advanced synthesis — connect all prior learning, critical analysis and exam preparation";

  const syllabusContext = syllabus?.trim()
    ? `\nInstructor-provided syllabus (align lesson content with these topics and outcomes):\n${syllabus.trim().slice(0, 1200)}\n`
    : "";

  // ── CALL 1: slides + narration (no quiz) ─────────────────────────────────
  const slidesPrompt = `You are a university lecturer delivering a spoken audio lesson. Each slide has a written version (title, body, key points) AND a spoken tutorScript that the AI tutor reads aloud to the student.

Course: "${courseTitle}" | Level: ${level} | Lesson: ${lessonNumber}/${totalLessons} (${stage})${syllabusContext}

Return ONLY valid JSON — no markdown, no code block.

{
  "lessonTitle": "Specific title for lesson ${lessonNumber}",
  "learningObjective": "By the end students will be able to [one measurable outcome]",
  "summary": "2 sentences summarising the lesson.",
  "lessonIntro": "90-110 word spoken introduction. Greet the student by lesson number and title. State the learning objective clearly. Preview all ${slidesPerLesson} slide topics in order. Warm, engaging, first-person tutor voice.",
  "slides": [
    {
      "slideNumber": 1,
      "title": "Specific slide title",
      "body": "4-5 sentences of rich, substantive content specific to ${courseTitle}. Include definitions, context, and real-world relevance.",
      "keyPoints": ["Specific takeaway 1", "Specific takeaway 2", "Specific takeaway 3", "Specific takeaway 4"],
      "tutorScript": "SPOKEN LECTURE — 200-240 words. Structure it like this: (1) Open with a compelling hook or real-world scenario that relates to the slide title in ${courseTitle}. (2) State and explain the slide title and why it fundamentally matters. (3) Teach each sentence of the body — expand on it, clarify technical terms, give real-world context and examples. (4) Walk through each key point by name and explain it with a concrete example or analogy the student can visualise. (5) Add one critical insight about this topic that is NOT written on the slide — something a practitioner would know. (6) If this is not the last slide, end with exactly one sentence that bridges to what comes next. Write in a warm, confident, engaging lecturer voice as if speaking directly to the student.",
      "tutorQuestion": "One open-ended reflection question about this slide."
    }
  ]
}

Generate exactly ${slidesPerLesson} slides. All content must be specific to "${courseTitle}", not generic. Each slide must cover a distinct subtopic — no repetition.`;

  const slidesResp = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: slidesPrompt }],
    temperature: 0.7,
    max_tokens: 7500,
    response_format: { type: "json_object" },
  });

  const rawSlides = slidesResp.choices[0].message.content;
  const slidesData = (() => { try { return JSON.parse(rawSlides); } catch { return JSON.parse(repairJSON(rawSlides)); } })();

  // ── CALL 2 & 3: quiz questions split across two calls (3 slides each) ──────
  async function fetchQuizBatch(slidesBatch, startIndex) {
    const slidesDetail = slidesBatch.map((s, i) => {
      const keyPts = (s.keyPoints || []).map(k => `    • ${k}`).join("\n");
      return [
        `--- Slide ${startIndex + i + 1}: "${s.title}" ---`,
        `Body: ${s.body || ""}`,
        keyPts ? `Key points:\n${keyPts}` : "",
        s.tutorScript ? `Tutor narration: ${s.tutorScript}` : "",
      ].filter(Boolean).join("\n");
    }).join("\n\n");

    const quizPrompt = `You are an expert at writing scenario-based quiz questions directly from slide content.

Course: "${courseTitle}" | Level: ${level}
Lesson ${lessonNumber}: "${slidesData.lessonTitle}"${syllabusContext}
You are given the FULL content of ${slidesBatch.length} slides below. Write 5 quiz questions for EACH slide. Every question MUST be grounded in the specific facts, concepts, examples, or key points on that slide — do not invent topics not covered there.

${slidesDetail}

Return ONLY valid JSON — no markdown, no code block.

{
  "quizzes": [
    {
      "slideIndex": ${startIndex},
      "questions": [
        {
          "question": "A 1-sentence real-world scenario drawn from this slide's content, followed by a specific question that can only be answered by someone who understood the slide.",
          "options": ["Correct answer using slide terminology", "Plausible distractor A", "Plausible distractor B", "Plausible distractor C"],
          "correctIndex": 1,
          "explanation": "1 sentence referencing the specific slide concept that makes this answer correct."
        }
      ]
    }
  ]
}

Rules:
- quizzes must have exactly ${slidesBatch.length} items (slideIndex ${startIndex} to ${startIndex + slidesBatch.length - 1}).
- Each questions array must have exactly 5 items.
- Vary correctIndex across 0–3; do NOT always use 0.
- All options must be plausible — no obviously wrong answers.
- Questions must test understanding of the slide, not generic knowledge of "${courseTitle}".`;

    const resp = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: quizPrompt }],
      temperature: 0.7,
      max_tokens: 4200,
      response_format: { type: "json_object" },
    });

    const raw = resp.choices[0].message.content;
    try { return JSON.parse(raw); } catch { return JSON.parse(repairJSON(raw)); }
  }

  const allSlides = slidesData.slides || [];
  const half = Math.ceil(allSlides.length / 2);
  const [quizA, quizB] = await Promise.all([
    fetchQuizBatch(allSlides.slice(0, half), 0),
    fetchQuizBatch(allSlides.slice(half), half),
  ]);

  const quizMap = {};
  [...(quizA.quizzes || []), ...(quizB.quizzes || [])].forEach(q => { quizMap[q.slideIndex] = q.questions; });

  // ── Merge quizzes into slides ─────────────────────────────────────────────
  const mergedSlides = allSlides.map((s, i) => ({ ...s, quiz: quizMap[i] || [] }));

  return { ...slidesData, slides: mergedSlides };
}

/**
 * Generate a 20-question final examination for a whole course.
 * @param {{ courseTitle: string, courseOverview: string, level: string }} params
 */
export async function generateCourseTest({ courseTitle, courseOverview, level, syllabus }) {
  const syllabusContext = syllabus?.trim()
    ? `\nInstructor syllabus (ensure exam questions cover these topics):\n${syllabus.trim().slice(0, 1200)}\n`
    : "";

  const prompt = `You are a senior academic examiner creating a final examination.

Course: "${courseTitle}"
Level: ${level}
Overview: ${courseOverview}${syllabusContext}

Generate exactly 20 multiple-choice examination questions that comprehensively assess mastery of the whole course.
Questions must span different topics and cognitive levels (recall, application, analysis, evaluation).
Every option must be plausible — avoid obviously wrong distractors.

Return ONLY valid JSON (no markdown, no code block):
{
  "testTitle": "Final Examination: ${courseTitle}",
  "timeLimit": 60,
  "passMark": 60,
  "instructions": "This is the final examination for ${courseTitle}. Answer all 20 questions. A score of 60% or above is required to pass and receive your certificate. Read each question carefully before answering.",
  "questions": [
    {
      "number": 1,
      "topic": "The broad topic this question assesses",
      "question": "A clear, well-formed examination question requiring genuine understanding",
      "options": [
        "Correct answer — specific and unambiguous",
        "Plausible distractor based on a common misconception",
        "Plausible distractor from a related concept",
        "Plausible distractor that sounds authoritative but is wrong"
      ],
      "correctIndex": 0,
      "explanation": "2 sentences: why the correct answer is right and what the wrong answers misrepresent."
    }
  ]
}

Generate all 20 questions covering the breadth of ${courseTitle}. Randomise the correctIndex (do not always use 0).`;

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
    temperature: 0.65,
    max_tokens: 4500,
    response_format: { type: "json_object" },
  });

  const raw = response.choices[0].message.content;
  try {
    return JSON.parse(raw);
  } catch {
    return JSON.parse(repairJSON(raw));
  }
}

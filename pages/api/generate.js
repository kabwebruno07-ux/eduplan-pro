export const config = {
  api: {
    responseLimit: false,
  },
};

const CURRICULA = {
  CBC: { full: "Zambian Competence Based Curriculum" },
  Cambridge: { full: "Cambridge International Education" },
  IB: { full: "International Baccalaureate" },
};

function buildPrompt(form) {
  const { curriculum, level, subject, docType, term, week, topic, duration, classSize, notes } = form;

  if (docType === "Scheme of Work") {
    if (curriculum === "CBC") {
      return `You are an experienced Zambian teacher and curriculum specialist. Generate a detailed and complete SCHEME OF WORK for the Zambian Competence Based Curriculum (CBC):
Curriculum: Zambian CBC | Level/Grade: ${level} | Subject: ${subject} | Term: ${term || "Term 1"} | Topics: ${topic} | Notes: ${notes || "None"}

Produce a professional Scheme of Work following the Zambian CBC format. Include a title block (School/Teacher/Grade/Subject/Term/Year - leave blanks). Include a brief rationale. Then for each of at least 13 weeks provide these columns:
Week Number | Topic / Sub-topic | Competencies/Learning Outcomes | Skills to be Developed | Values and Attitudes | Suggested Teaching and Learning Activities | Teaching/Learning Resources | Assessment Methods/Indicators

Make it comprehensive and ready to use.`;
    }
    if (curriculum === "Cambridge") {
      return `You are an expert Cambridge International Education curriculum specialist. Generate a detailed SCHEME OF WORK aligned to Cambridge ${level} standards:
Level: ${level} | Subject: ${subject} | Term: ${term || "Term 1"} | Topics: ${topic} | Notes: ${notes || "None"}

Include a header block. Cover at least 12-14 weeks. For each week include: Learning Objectives (Cambridge LO format), Suggested Activities (core and supplementary), Resources (Cambridge endorsed where possible), Assessment Opportunities, Cross-curricular Links, Differentiation Strategies, Prior Knowledge. Make it professional and ready to use.`;
    }
    if (curriculum === "IB") {
      const prog = level.includes("PYP") ? "PYP" : level.includes("MYP") ? "MYP" : "DP";
      return `You are an expert IB educator. Generate a comprehensive IB UNIT PLANNER / SCHEME OF WORK:
Programme: IB ${prog} | Level: ${level} | Subject: ${subject} | Term/Unit: ${term || "Unit 1"} | Topic: ${topic} | Notes: ${notes || "None"}
${prog === "PYP" ? `Include: Central Idea, Lines of Inquiry (3), Key Concepts, Related Concepts, Learner Profile Attributes, ATL Skills, Transdisciplinary Theme, weekly breakdown with activities/resources/formative tasks.` : ""}
${prog === "MYP" ? `Include: Key/Related Concepts, Global Context, Statement of Inquiry, Inquiry Questions (Factual/Conceptual/Debatable), ATL Skills, MYP Subject Objectives (Criterion A/B/C/D), weekly breakdown, summative assessment descriptor.` : ""}
${prog === "DP" ? `Include: IB syllabus mapping, Essential Questions, TOK connections, CAS connections, weekly breakdown with learning objectives/activities/resources, Internal Assessment preparation notes, Past Paper alignment.` : ""}
Provide a complete ready-to-use document.`;
    }
  }

  if (docType === "Weekly Forecast") {
    return `You are an experienced Zambian teacher. Generate a detailed WEEKLY FORECAST for the Zambian CBC:
Grade/Level: ${level} | Subject: ${subject} | Term: ${term || "Term 1"} | Week: ${week || "Week 1"} | Topic: ${topic} | Class Size: ${classSize || "Not specified"} | Notes: ${notes || "None"}

Produce a professional Weekly Forecast in standard Zambian CBC format. HEADER: School/Teacher/Grade/Subject/Term/Week/Dates (leave blanks).
For each DAY (Monday to Friday) provide: Day/Date, Lesson Number, Topic/Sub-topic, Specific Competencies/Learning Outcomes for that day, Pupil-centred Teaching and Learning Activities (Introduction/Main Activity/Conclusion), Resources/Materials, Values and Attitudes, Assessment/Evaluation Strategy, Teacher's Remarks (blank).
End with a Weekly Summary: Topics covered, competencies addressed, challenges anticipated, remediation suggestions. Make it practical and directly usable.`;
  }

  if (docType === "Lesson Plan") {
    if (curriculum === "CBC") {
      return `You are a highly experienced Zambian CBC teacher. Generate a DETAILED LESSON PLAN following the Zambian CBC format:
Grade/Level: ${level} | Subject: ${subject} | Topic: ${topic} | Duration: ${duration || "40 minutes"} | Term: ${term || "Term 1"} | Class Size: ${classSize || "Not specified"} | Notes: ${notes || "None"}

Include ALL of these sections:
1. LESSON IDENTIFICATION BLOCK (School/Teacher/Grade/Subject/Topic/Sub-topic/Date/Duration/Class Size)
2. COMPETENCIES (Main competency + specific sub-competencies)
3. LEARNING OUTCOMES (minimum 3, observable and measurable)
4. SKILLS TO BE DEVELOPED (minimum 3)
5. VALUES AND ATTITUDES TO BE INSTILLED (minimum 2)
6. CROSS-CUTTING ISSUES (HIV/AIDS, Gender, Environment, ICT as applicable)
7. PREREQUISITE KNOWLEDGE / PRIOR LEARNING
8. TEACHING AND LEARNING RESOURCES / MATERIALS
9. LESSON PROCEDURE:
   a. Introduction/Orientation (5-8 min)
   b. Main Activity/Development
   c. Practice/Application
   d. Conclusion/Summary (5 min)
10. DIFFERENTIATION STRATEGIES (slow learners + gifted learners)
11. ASSESSMENT/EVALUATION (formative strategies, indicators/rubric, homework)
12. TEACHER'S SELF-EVALUATION/REFLECTION (leave as prompts)`;
    }
    if (curriculum === "Cambridge") {
      return `You are an expert Cambridge International Education teacher. Generate a COMPREHENSIVE LESSON PLAN aligned to Cambridge ${level} standards:
Level: ${level} | Subject: ${subject} | Topic: ${topic} | Duration: ${duration || "60 minutes"} | Term: ${term || "Term 1"} | Class Size: ${classSize || "Not specified"} | Notes: ${notes || "None"}

Include: 1) LESSON INFORMATION block 2) CAMBRIDGE LEARNING OBJECTIVES (with syllabus code references) 3) PRIOR LEARNING 4) KEY VOCABULARY 5) LESSON STRUCTURE (time-stamped: Starter 5-10min, Main Teaching, Plenary 5-10min) 6) TEACHING METHODS 7) DIFFERENTIATION (scaffolding, extension, EAL) 8) RESOURCES 9) ASSESSMENT FOR LEARNING (success criteria, Cambridge assessment objectives) 10) HOMEWORK/NEXT STEPS 11) REFLECTION PROMPTS`;
    }
    if (curriculum === "IB") {
      const prog = level.includes("PYP") ? "PYP" : level.includes("MYP") ? "MYP" : "DP";
      return `You are an expert IB ${prog} educator. Generate a DETAILED IB ${prog} LESSON PLAN:
Programme: IB ${prog} | Level: ${level} | Subject: ${subject} | Topic: ${topic} | Duration: ${duration || "60 minutes"} | Unit: ${term || "Unit 1"} | Class Size: ${classSize || "Not specified"} | Notes: ${notes || "None"}
${prog === "PYP" ? `Include: Lesson Overview, Transdisciplinary Connections (Central Idea, Lines of Inquiry, Learner Profile, Key Concepts), Learning Outcomes, ATL Skills, Lesson Structure (Tuning In, Finding Out & Sorting Out, Going Further, Reflection), Differentiation, Resources, Formative Assessment, Teacher Reflection Prompts.` : ""}
${prog === "MYP" ? `Include: Lesson Overview, MYP Framework Connections (Key Concept, Related Concepts, Global Context, Statement of Inquiry, Inquiry Questions, ATL Skills, Criterion-referenced Objectives), Learning Outcomes, Lesson Structure time-stamped, Differentiation, Resources, Formative Assessment, Teacher Reflection Prompts.` : ""}
${prog === "DP" ? `Include: Lesson Overview, DP Syllabus Alignment (syllabus reference, assessment objectives, TOK connection, IA relevance), Learning Outcomes, Lesson Structure time-stamped (Activation, Concept Introduction, Guided Practice, Independent Inquiry, TOK moment), Key Vocabulary, Resources, Differentiation (HL/SL), Formative Assessment, Homework, Teacher Reflection Prompts.` : ""}`;
    }
  }

  return `Generate a ${docType} for ${curriculum} ${level} ${subject} on topic: ${topic}.`;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "API key not configured. Please set ANTHROPIC_API_KEY in your environment variables." });
  }

  const form = req.body;
  if (!form || !form.curriculum || !form.subject || !form.docType || !form.topic) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  const prompt = buildPrompt(form);

  try {
    const anthropicRes = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4000,
        stream: true,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!anthropicRes.ok) {
      const errText = await anthropicRes.text();
      return res.status(anthropicRes.status).json({ error: `Anthropic API error: ${errText}` });
    }

    // Stream the response back to the client
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const reader = anthropicRes.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      res.write(chunk);
    }

    res.end();
  } catch (err) {
    console.error("Generate error:", err);
    if (!res.headersSent) {
      res.status(500).json({ error: err.message });
    } else {
      res.end();
    }
  }
}

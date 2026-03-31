import os
import json
import csv
import io
from typing import List, Optional
from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv
import anthropic

load_dotenv()

app = FastAPI(title="RoleRoad AI")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

client = anthropic.Anthropic(api_key=os.getenv("ANTHROPIC_API_KEY"))

POPULAR_ROLES = [
    "Machine Learning Engineer",
    "Data Scientist",
    "MLOps Engineer",
    "AI Research Scientist",
    "Data Engineer",
    "Computer Vision Engineer",
    "NLP / LLM Engineer",
    "Full Stack Developer",
    "Backend Engineer",
    "Frontend Engineer",
    "DevOps / Platform Engineer",
    "Cloud Architect",
    "Cybersecurity Analyst",
    "Security Engineer",
    "Product Manager",
    "Data Analyst",
    "Software Developer",
    "Site Reliability Engineer",
    "Mobile Developer",
    "Blockchain Developer",
]

ANALYSIS_PROMPT = """You are RoleRoad AI — a precise career roadmap engine. Analyze the user's profile and generate a complete JSON career roadmap.

Target Role: {target_role}
Current Skills: {current_skills}
Years of Experience: {years_experience}
Current/Previous Role: {current_role}
Degree/Education: {education}

Generate a detailed JSON response with EXACTLY this structure (no markdown, no explanation, just JSON):
{{
  "readiness_score": <integer 0-100>,
  "readiness_label": "<one of: Beginner|Novice|Intermediate|Advanced|Job-Ready>",
  "summary": "<2-3 sentence personalized assessment addressing their specific background>",
  "estimated_months_to_ready": <integer>,
  "market_demand": "<High|Medium|Low>",
  "salary_range": {{
    "entry_usd": <integer>,
    "mid_usd": <integer>,
    "senior_usd": <integer>
  }},
  "top_companies": ["<company1>", "<company2>", "<company3>", "<company4>", "<company5>"],
  "required_skills": [
    {{
      "name": "<skill name>",
      "category": "<Programming|ML/AI|Data|Cloud|DevOps|Security|Tools|Soft Skills>",
      "importance": "<Critical|High|Medium>",
      "user_has": <true if skill appears in user's current skills list, false otherwise>,
      "proficiency_needed": "<Beginner|Intermediate|Advanced>",
      "learn_time_weeks": <integer>
    }}
  ],
  "tool_stack": [
    {{
      "name": "<tool or technology>",
      "category": "<category>",
      "purpose": "<one line: what it's used for in this role>",
      "priority": "<Must Learn|Recommended|Nice to Have>",
      "user_has": <true|false>
    }}
  ],
  "certifications": [
    {{
      "name": "<certification name>",
      "provider": "<AWS|Google|Microsoft|Coursera|edX|CompTIA|other>",
      "difficulty": "<Beginner|Intermediate|Advanced>",
      "duration_weeks": <integer>,
      "cost_usd": <integer, 0 if free>,
      "priority": "<High|Medium|Low>",
      "provider_hint": "<short provider URL hint like aws.amazon.com/certification>"
    }}
  ],
  "project_ideas": [
    {{
      "title": "<project title>",
      "description": "<2-3 sentences: what to build and why it impresses>",
      "skills_practiced": ["<skill1>", "<skill2>", "<skill3>"],
      "difficulty": "<Beginner|Intermediate|Advanced>",
      "estimated_weeks": <integer>,
      "github_worthy": <true|false>,
      "wow_factor": "<one sentence: what makes this stand out on a resume>"
    }}
  ],
  "roadmap_phases": [
    {{
      "phase": <integer>,
      "title": "<phase title>",
      "duration_weeks": <integer>,
      "focus": "<one line describing the phase theme>",
      "goals": ["<goal1>", "<goal2>", "<goal3>"],
      "skills_to_learn": ["<skill1>", "<skill2>"],
      "milestones": ["<milestone1>", "<milestone2>"],
      "resources": ["<resource name + type e.g. 'fast.ai Deep Learning Course (free)'>"]
    }}
  ],
  "skill_gaps": [
    {{
      "skill": "<skill name>",
      "gap_type": "<Missing|Needs Improvement>",
      "impact": "<High|Medium|Low>",
      "why_needed": "<one sentence>",
      "action": "<specific actionable step>"
    }}
  ],
  "interview_prep": {{
    "common_questions": [
      "<question1>",
      "<question2>",
      "<question3>",
      "<question4>",
      "<question5>"
    ],
    "technical_topics": ["<topic1>", "<topic2>", "<topic3>", "<topic4>"],
    "behavioral_tips": ["<tip1>", "<tip2>", "<tip3>"],
    "red_flags_to_avoid": ["<red_flag1>", "<red_flag2>"]
  }},
  "strengths": ["<strength1 based on user skills>", "<strength2>", "<strength3>"],
  "quick_wins": ["<thing they can do this week>", "<quick win 2>", "<quick win 3>"]
}}

Rules:
- readiness_score: 0 if no relevant skills, 100 if fully ready. Be realistic.
- For user_has fields: check case-insensitively against the current skills list.
- Include 8-12 required_skills, 6-10 tool_stack items, 3-5 certifications, 4-6 project_ideas, 4-6 roadmap_phases, 5-8 skill_gaps.
- Be specific to the exact target role and the user's actual background.
- Return ONLY the JSON object."""


class AnalyzeRequest(BaseModel):
    target_role: str
    current_skills: List[str]
    years_experience: Optional[int] = 0
    current_role: Optional[str] = ""
    education: Optional[str] = ""


class ChatRequest(BaseModel):
    message: str
    target_role: str
    history: Optional[List[dict]] = []
    analysis_context: Optional[dict] = None


class CandidateRow(BaseModel):
    name: str
    email: str
    target_role: str
    current_skills: List[str]
    education: Optional[str] = ""
    years_experience: Optional[int] = 0
    linkedin: Optional[str] = ""
    github: Optional[str] = ""
    resume_url: Optional[str] = ""


def parse_skills(skills_str: str) -> List[str]:
    if not skills_str:
        return []
    separators = [",", ";", "|", "\n"]
    for sep in separators:
        if sep in skills_str:
            return [s.strip() for s in skills_str.split(sep) if s.strip()]
    return [s.strip() for s in skills_str.split() if s.strip()]


def clean_json_response(text: str) -> str:
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1]) if lines[-1] == "```" else "\n".join(lines[1:])
    return text.strip()


@app.get("/api/roles")
def get_roles():
    return {"roles": POPULAR_ROLES}


@app.post("/api/analyze")
async def analyze(req: AnalyzeRequest):
    skills_str = ", ".join(req.current_skills) if req.current_skills else "None provided"

    prompt = ANALYSIS_PROMPT.format(
        target_role=req.target_role,
        current_skills=skills_str,
        years_experience=req.years_experience or 0,
        current_role=req.current_role or "Not specified",
        education=req.education or "Not specified",
    )

    try:
        message = client.messages.create(
            model="claude-opus-4-6",
            max_tokens=4096,
            messages=[{"role": "user", "content": prompt}],
        )
        raw = clean_json_response(message.content[0].text)
        data = json.loads(raw)
        return data
    except json.JSONDecodeError as e:
        raise HTTPException(status_code=500, detail=f"AI returned malformed JSON: {e}")
    except anthropic.APIError as e:
        raise HTTPException(status_code=502, detail=f"AI API error: {e}")


@app.post("/api/chat")
async def chat(req: ChatRequest):
    context_snippet = ""
    if req.analysis_context:
        score = req.analysis_context.get("readiness_score", "?")
        gaps = [g["skill"] for g in req.analysis_context.get("skill_gaps", [])[:3]]
        context_snippet = f"\nUser's readiness score: {score}/100. Top skill gaps: {', '.join(gaps)}."

    system = f"""You are RoleRoad AI, an expert career coach for tech roles.
The user is targeting: {req.target_role}.{context_snippet}
Be specific, encouraging, and concise. Use bullet points when listing items.
Reference their actual situation when possible."""

    messages = [{"role": h["role"], "content": h["content"]} for h in (req.history or [])]
    messages.append({"role": "user", "content": req.message})

    async def generate():
        try:
            with client.messages.stream(
                model="claude-sonnet-4-6",
                max_tokens=800,
                system=system,
                messages=messages,
            ) as stream:
                for text in stream.text_stream:
                    yield f"data: {json.dumps({'text': text})}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return StreamingResponse(generate(), media_type="text/event-stream")


@app.post("/api/extract-skills")
async def extract_skills(payload: dict):
    text = payload.get("text", "")
    if not text.strip():
        return {"skills": []}

    prompt = f"""Extract all technical skills, programming languages, frameworks, tools, databases, and technologies from this text.
Return ONLY a JSON array of skill name strings. No explanation.

Text:
{text[:3000]}

Return format: ["skill1", "skill2", ...]"""

    message = client.messages.create(
        model="claude-haiku-4-5-20251001",
        max_tokens=400,
        messages=[{"role": "user", "content": prompt}],
    )
    raw = clean_json_response(message.content[0].text)
    skills = json.loads(raw)
    return {"skills": skills}


@app.post("/api/batch-analyze")
async def batch_analyze(candidates: List[CandidateRow]):
    """Analyze multiple candidates at once (instructor mode)."""
    results = []
    for candidate in candidates:
        skills_str = ", ".join(candidate.current_skills) if candidate.current_skills else "None"
        prompt = ANALYSIS_PROMPT.format(
            target_role=candidate.target_role,
            current_skills=skills_str,
            years_experience=candidate.years_experience or 0,
            current_role="Student",
            education=candidate.education or "Not specified",
        )
        try:
            message = client.messages.create(
                model="claude-opus-4-6",
                max_tokens=4096,
                messages=[{"role": "user", "content": prompt}],
            )
            raw = clean_json_response(message.content[0].text)
            analysis = json.loads(raw)
            results.append({
                "name": candidate.name,
                "email": candidate.email,
                "target_role": candidate.target_role,
                "linkedin": candidate.linkedin,
                "github": candidate.github,
                "resume_url": candidate.resume_url,
                "analysis": analysis,
            })
        except Exception as e:
            results.append({
                "name": candidate.name,
                "email": candidate.email,
                "target_role": candidate.target_role,
                "error": str(e),
            })
    return {"results": results}


@app.post("/api/parse-csv")
async def parse_csv(file: UploadFile = File(...)):
    """Parse a CSV file of candidates (Google Form export format)."""
    content = await file.read()
    text = content.decode("utf-8-sig")
    reader = csv.DictReader(io.StringIO(text))
    candidates = []

    for row in reader:
        # Try to map common Google Form column names
        name = row.get("Name", row.get("Full Name", row.get("name", "")))
        email = row.get("Email Address", row.get("Email", row.get("email", "")))
        skills_raw = row.get("Skills", row.get("Technical Skills", row.get("skills", "")))
        target_role = row.get("Target Role", row.get("Desired Role", row.get("target_role", "")))
        education = row.get("Degree", row.get("Education", row.get("education", "")))
        linkedin = row.get("LinkedIn", row.get("LinkedIn URL", ""))
        github = row.get("GitHub", row.get("GitHub URL", ""))
        resume_url = row.get("Resume", row.get("Resume URL", ""))

        if name and email:
            candidates.append({
                "name": name.strip(),
                "email": email.strip(),
                "target_role": target_role.strip() or "Software Developer",
                "current_skills": parse_skills(skills_raw),
                "education": education.strip(),
                "linkedin": linkedin.strip(),
                "github": github.strip(),
                "resume_url": resume_url.strip(),
            })

    return {"candidates": candidates, "count": len(candidates)}

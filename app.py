# Career Compass - Complete Multi-Page Flask Application
# SIMPLIFIED: Removed all salary display from results

from flask import Flask, render_template, request, jsonify, url_for, redirect, send_file
import json
import base64
import urllib.parse
import csv
from datetime import datetime
import os
import re
from io import BytesIO
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.lib.units import inch
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, PageBreak, Image, KeepTogether
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_RIGHT
from reportlab.pdfgen import canvas
from reportlab.lib.utils import ImageReader

# Optional: Groq AI for chatbot
try:
    from groq import Groq
    from dotenv import load_dotenv
    load_dotenv()
    groq_client = Groq(api_key=os.getenv("GROQ_API_KEY"))
    GROQ_AVAILABLE = True
except Exception as e:
    GROQ_AVAILABLE = False
    print(f"Warning: Groq API not available - {str(e)}")

app = Flask(__name__)
app.secret_key = os.getenv("SECRET_KEY", "your-secret-key-change-this-in-production")

# Load career data
def load_careers_csv():
    careers = []
    try:
        with open('careers.csv', 'r', encoding='utf-8') as f:
            reader = csv.DictReader(f)
            for row in reader:
                careers.append(row)
    except FileNotFoundError:
        print("Warning: careers.csv not found")
    return careers

def load_colleges_json():
    try:
        with open('colleges.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        print("Warning: colleges.json not found")
        return []

careers_data = load_careers_csv()
colleges_data = load_colleges_json()

ANALYTICS_FILE = "analytics.json"

# ════════════════════════════════════════════════════════════════════
# ALL 25 QUESTIONS - FIXED SYNTAX
# ════════════════════════════════════════════════════════════════════
questions = [
    {
        "q": "When you face a complex problem, which is your first step?",
        "options": [
            ("Break it into logical parts", {"analytical": 2}),
            ("Search for patterns in data", {"analytical": 1, "research": 1}),
            ("Brainstorm creative solutions", {"creative": 2}),
            ("Understand human factors involved", {"social": 2}),
            ("Read research literature", {"research": 2})
        ]
    },
    {
        "q": "Which activity makes you lose track of time?",
        "options": [
            ("Building or coding something", {"technical": 2}),
            ("Designing visuals or UX", {"creative": 2}),
            ("Reading about people or law/policy", {"policy": 2, "social": 1}),
            ("Following markets/business news", {"financial": 2}),
            ("Studying biology/experiments", {"medical": 1, "research": 1})
        ]
    },
    {
        "q": "Which statement fits you best about decisions?",
        "options": [
            ("I rely on data and logic", {"analytical": 2}),
            ("I follow ethical/societal impact", {"policy": 2}),
            ("I take calculated risks for big rewards", {"risk": 2}),
            ("I prefer stable predictable outcomes", {"risk": -1}),
            ("I trust creative intuition", {"creative": 2})
        ]
    },
    {
        "q": "Which problems excite you most?",
        "options": [
            ("Optimization, algorithms, systems", {"technical": 2, "analytical": 1}),
            ("Market trends and investments", {"financial": 2}),
            ("Patient care and health challenges", {"medical": 2, "social": 1}),
            ("Social issues and governance", {"policy": 2}),
            ("Visual storytelling and design", {"creative": 2})
        ]
    },
    {
        "q": "In a team, what role do you take?",
        "options": [
            ("Architect/system-builder", {"technical": 2}),
            ("Researcher/data analyst", {"analytical": 2, "research": 1}),
            ("Designer/visualiser", {"creative": 2}),
            ("Mediator/counselor", {"social": 2}),
            ("Leader/decision-maker", {"leadership": 2})
        ]
    },
    {
        "q": "Work environment you prefer:",
        "options": [
            ("Highly structured rules/routines", {}),
            ("Fast-paced/competitive", {"risk": 1, "leadership": 1}),
            ("Flexible/creative studio", {"creative": 2}),
            ("Fieldwork and people-facing", {"social": 2}),
            ("Lab or research setting", {"research": 2})
        ]
    },
    {
        "q": "How do you feel about becoming an expert?",
        "options": [
            ("Love it – I enjoy mastering depth", {"research": 2}),
            ("Prefer mix of depth/breadth", {"analytical": 1}),
            ("I like being a generalist", {})
        ]
    },
    {
        "q": "How strong are your quantitative/math/logic skills?",
        "options": [
            ("Very strong", {"analytical": 2}),
            ("Moderate", {"analytical": 1}),
            ("Weak", {})
        ]
    },
    {
        "q": "How strong are your communication/storytelling skills?",
        "options": [
            ("Very strong", {"social": 2}),
            ("Moderate", {"social": 1}),
            ("Weak", {})
        ]
    },
    {
        "q": "Do you enjoy coding/programming tasks?",
        "options": [
            ("Yes, a lot", {"technical": 2}),
            ("Somewhat", {"technical": 1}),
            ("Not at all", {})
        ]
    },
    {
        "q": "How comfortable are you with uncertainty and risk?",
        "options": [
            ("High – I take risks", {"risk": 2}),
            ("Moderate", {"risk": 1}),
            ("Low – I prefer stability", {"risk": -1})
        ]
    },
    {
        "q": "What motivates you most?",
        "options": [
            ("Money/status", {"financial": 2}),
            ("Impact on people/society", {"social": 1, "policy": 1}),
            ("Creative freedom/expression", {"creative": 2}),
            ("Technical challenge/learning", {"technical": 2}),
            ("Job security", {})
        ]
    },
    {
        "q": "Preferred time-horizon for career impact:",
        "options": [
            ("Short-term wins/fast feedback", {"risk": 1}),
            ("Mid-term growth (5-10 years)", {}),
            ("Long-term legacy (research/policy)", {"research": 1, "policy": 1})
        ]
    },
    {
        "q": "Do you prefer working mostly:",
        "options": [
            ("With computers/systems", {"technical": 2}),
            ("With people directly", {"social": 2}),
            ("With physical objects/spaces", {}),
            ("With data/analysis", {"analytical": 2})
        ]
    },
    {
        "q": "Rate your tolerance for high-pressure environments:",
        "options": [
            ("High – I thrive under pressure", {"risk": 1}),
            ("Moderate", {}),
            ("Low – I prefer calm", {"risk": -1})
        ]
    },
    {
        "q": "Which subject did you enjoy most in school?",
        "options": [
            ("Mathematics/Physics", {"analytical": 2, "technical": 1}),
            ("Biology/Chemistry", {"medical": 2, "research": 1}),
            ("Literature/History", {"social": 1, "policy": 1}),
            ("Art/Music", {"creative": 2}),
            ("Economics/Business", {"financial": 2})
        ]
    },
    {
        "q": "How do you prefer to learn new skills?",
        "options": [
            ("Hands-on practice and experimentation", {"technical": 2}),
            ("Reading books and research papers", {"research": 2}),
            ("Watching videos and tutorials", {"creative": 1}),
            ("Learning from mentors and people", {"social": 2}),
            ("Taking structured courses", {"analytical": 1})
        ]
    },
    {
        "q": "What's your approach to starting a new project?",
        "options": [
            ("Plan everything in detail first", {"analytical": 2}),
            ("Jump in and figure it out", {"risk": 2}),
            ("Research what others have done", {"research": 2}),
            ("Collaborate and brainstorm with team", {"social": 1, "leadership": 1}),
            ("Create a visual mockup first", {"creative": 2})
        ]
    },
    {
        "q": "Which activity sounds most appealing for a weekend?",
        "options": [
            ("Building a personal project or app", {"technical": 2}),
            ("Volunteering for a social cause", {"social": 2, "policy": 1}),
            ("Reading about investments and stocks", {"financial": 2}),
            ("Creating art, music, or content", {"creative": 2}),
            ("Attending a healthcare/science workshop", {"medical": 1, "research": 1})
        ]
    },
    {
        "q": "How do you handle criticism or feedback?",
        "options": [
            ("Analyze it objectively and improve", {"analytical": 2}),
            ("Use it to fuel my determination", {"risk": 1, "leadership": 1}),
            ("Take time to reflect emotionally", {"social": 1}),
            ("Research best practices to address it", {"research": 1}),
            ("Defend my creative vision", {"creative": 1})
        ]
    },
    {
        "q": "What type of problems do you solve best?",
        "options": [
            ("Technical/computational problems", {"technical": 2, "analytical": 1}),
            ("Interpersonal conflicts", {"social": 2}),
            ("Strategic business challenges", {"financial": 1, "leadership": 1}),
            ("Design and aesthetic issues", {"creative": 2}),
            ("Scientific research questions", {"research": 2, "medical": 1})
        ]
    },
    {
        "q": "How important is work-life balance to you?",
        "options": [
            ("Very important - I need clear boundaries", {"risk": -1}),
            ("Somewhat important", {}),
            ("Not very - I'm willing to work long hours", {"risk": 1, "leadership": 1})
        ]
    },
    {
        "q": "Which describes your ideal work output?",
        "options": [
            ("Functional software or systems", {"technical": 2}),
            ("Research papers or discoveries", {"research": 2}),
            ("Visual designs or creative content", {"creative": 2}),
            ("Financial growth or investments", {"financial": 2}),
            ("Positive impact on people's lives", {"social": 2, "medical": 1})
        ]
    },
    {
        "q": "How do you stay updated in your field of interest?",
        "options": [
            ("Follow tech blogs and GitHub", {"technical": 2}),
            ("Read research journals", {"research": 2}),
            ("Attend networking events", {"social": 1, "leadership": 1}),
            ("Follow market news and trends", {"financial": 2}),
            ("Explore creative portfolios", {"creative": 2})
        ]
    },
    {
        "q": "What's your primary career goal?",
        "options": [
            ("Build innovative technology", {"technical": 2}),
            ("Lead and manage teams", {"leadership": 2}),
            ("Make scientific discoveries", {"research": 2, "medical": 1}),
            ("Create financial wealth", {"financial": 2, "risk": 1}),
            ("Drive social change", {"policy": 2, "social": 1}),
            ("Express creative vision", {"creative": 2})
        ]
    }
]

ATTRIBUTES = ["technical", "analytical", "creative", "social", "leadership",
              "medical", "financial", "policy", "research", "risk"]

# ════════════════════════════════════════════════════════════════════
# ASSESSMENT LOGIC
# ════════════════════════════════════════════════════════════════════
def compute_attributes_from_answers(answers):
    attributes = {a: 0 for a in ATTRIBUTES}
    for q_idx, choice_idx in enumerate(answers):
        if q_idx < len(questions):
            q = questions[q_idx]
            if choice_idx < len(q["options"]):
                _, score_dict = q["options"][choice_idx]
                for attr, val in score_dict.items():
                    attributes[attr] += val
    return attributes

def compute_career_scores(attributes):
    scored_careers = []
    for career in careers_data:
        score = 0
        for attr in ATTRIBUTES:
            if attr in career:
                try:
                    score += attributes.get(attr, 0) * int(career.get(attr, 0))
                except:
                    pass
        career_result = {
            "career": career.get("career", "Unknown Career"),
            "description": career.get("description", "Career description not available"),
            "score": score
        }
        scored_careers.append(career_result)

    scored_careers.sort(key=lambda x: x["score"], reverse=True)
    return scored_careers

# ════════════════════════════════════════════════════════════════════
# HELPER FUNCTIONS
# ════════════════════════════════════════════════════════════════════
def save_analytics(career_name):
    try:
        if os.path.exists(ANALYTICS_FILE):
            with open(ANALYTICS_FILE, 'r') as f:
                analytics = json.load(f)
        else:
            analytics = {}

        analytics[career_name] = analytics.get(career_name, 0) + 1

        with open(ANALYTICS_FILE, 'w') as f:
            json.dump(analytics, f, indent=2)
    except Exception as e:
        print(f"Analytics error: {e}")

def make_share_token(payload):
    j = json.dumps(payload)
    b = base64.urlsafe_b64encode(j.encode()).decode()
    return urllib.parse.quote_plus(b)

def read_share_token(token):
    try:
        b = urllib.parse.unquote_plus(token)
        j = base64.urlsafe_b64decode(b.encode()).decode()
        return json.loads(j)
    except Exception:
        return None

def generate_beautiful_pdf(attributes, top_careers, user_details):
    """Generate PDF report - NO SALARY INFO"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter)
    elements = []
    styles = getSampleStyleSheet()

    # Title
    title_style = ParagraphStyle(
        'CustomTitle',
        parent=styles['Heading1'],
        fontSize=24,
        textColor=colors.HexColor('#4a6cf7'),
        alignment=TA_CENTER
    )
    elements.append(Paragraph("Career Compass Report", title_style))
    elements.append(Spacer(1, 20))

    # User details
    elements.append(Paragraph(f"<b>Name:</b> {user_details.get('name', 'N/A')}", styles['Normal']))
    elements.append(Paragraph(f"<b>Email:</b> {user_details.get('email', 'N/A')}", styles['Normal']))
    elements.append(Spacer(1, 20))

    # Top careers (NO SALARY)
    elements.append(Paragraph("Top Career Matches:", styles['Heading2']))
    for i, career in enumerate(top_careers[:5], 1):
        elements.append(Paragraph(f"{i}. {career['career']} (Match Score: {career['score']})", styles['Normal']))
        if career.get('description'):
            elements.append(Paragraph(f"   {career['description']}", styles['Normal']))
        elements.append(Spacer(1, 10))

    doc.build(elements)
    buffer.seek(0)
    return buffer

# ════════════════════════════════════════════════════════════════════
# FLASK ROUTES
# ════════════════════════════════════════════════════════════════════
@app.route("/")
@app.route("/home")
def homepage():
    return render_template("homepage.html")

@app.route("/assessment")
def assessment():
    questions_safe = []
    for q in questions:
        questions_safe.append({
            "q": q["q"],
            "options": [opt[0] for opt in q["options"]]
        })
    return render_template("assessment.html", questions=questions_safe)

@app.route("/submit", methods=["POST"])
def submit():
    data = request.get_json()
    answers = data.get("answers", [])
    answers = [int(x) for x in answers]

    attributes = compute_attributes_from_answers(answers)
    ranked = compute_career_scores(attributes)
    top10 = ranked[:10]

    if top10:
        save_analytics(top10[0]['career'])

    # NO SALARY ENRICHMENT - Keep it simple, just career and description

    payload = {
        "attributes": attributes,
        "top10": top10,
        "timestamp": datetime.now().isoformat()
    }

    token = make_share_token(payload)
    share_url = url_for("share", token=token, _external=True)

    return jsonify({"token": token, "share_url": share_url, "top10": top10})

@app.route("/share/<token>")
def share(token):
    payload = read_share_token(token)
    if not payload:
        return "Invalid or expired share link", 400

    return render_template("results.html",
                         attributes=payload.get("attributes", {}),
                         top10=payload.get("top10", []),
                         share_token=token)

@app.route("/colleges")
def colleges():
    return render_template("colleges.html")

@app.route("/api/colleges", methods=["POST"])
def get_colleges():
    data = request.get_json() or {}

    # Values coming from colleges.js
    raw_career = (data.get("career") or "").strip().lower()
    location = (data.get("location") or "").strip().lower()
    budget = (data.get("budget") or "").strip().lower()
    college_type = (data.get("type") or "").strip().lower()

    filtered = list(colleges_data)  # start with all colleges

    # ----- Location filter -----
    if location:
        filtered = [
            c for c in filtered
            if location in c.get("location", "").lower()
        ]

    # ----- Type filter (Government / Private) -----
    if college_type:
        filtered = [
            c for c in filtered
            if c.get("type", "").lower() == college_type
        ]

    # ----- Career → course keyword mapping -----
    # These are tuned to match actual course names in colleges.json
    CAREER_COURSE_KEYWORDS = {
        # MEDICAL / DOCTOR TRACK
        "medical": [
            "mbbs", "md", "ms", "medical", "medicine",
            "nursing", "dental", "pharmacy", "biotech",
            "biology", "health", "physiotherapy"
        ],
        "doctor": [
            "mbbs", "md", "ms", "medical", "medicine",
            "nursing", "dental", "pharmacy"
        ],
        "mbbs": [
            "mbbs", "medical", "medicine"
        ],

        # ENGINEERING / TECH
        "engineering": [
            "engineering", "computer science", "it",
            "mechanical", "electrical", "electronics",
            "civil", "chemical", "ai", "data science"
        ],
        "cs": [
            "computer science", "it", "data science", "ai"
        ],

        # LAW
        "law": ["law", "ba llb", "llb", "llm"],

        # BUSINESS / COMMERCE / MANAGEMENT
        "business": ["bba", "mba", "management", "commerce", "finance", "economics"],
        "commerce": ["b.com", "commerce", "accounting", "finance"],
        "management": ["management", "mba", "bba"],

        # ARTS / HUMANITIES
        "arts": ["arts", "humanities", "psychology", "history", "english", "political science"],
        "design": ["design", "fashion", "architecture"],
        # You can add more mappings as needed
    }

    def normalize_key(career_text: str) -> str:
        """Pick a broad bucket key from the raw career string."""
        if not career_text:
            return ""
        if "doctor" in career_text or "mbbs" in career_text:
            return "doctor"
        if "medic" in career_text or "health" in career_text:
            return "medical"
        if "engineer" in career_text or "engineering" in career_text:
            return "engineering"
        if "law" in career_text or "llb" in career_text:
            return "law"
        if "commerce" in career_text or "b.com" in career_text:
            return "commerce"
        if "management" in career_text or "mba" in career_text or "bba" in career_text:
            return "management"
        if "design" in career_text or "fashion" in career_text:
            return "design"
        if "art" in career_text or "humanities" in career_text:
            return "arts"
        if "cs" in career_text or "computer science" in career_text or "software" in career_text:
            return "cs"
        return career_text  # fall back to the raw text as key

    # ----- Career filter using course keywords -----
    if raw_career:
        key = normalize_key(raw_career)
        keywords = CAREER_COURSE_KEYWORDS.get(key, [raw_career])

        def matches_career(college):
            courses = [str(x).lower() for x in college.get("courses", [])]
            for course in courses:
                for kw in keywords:
                    if kw in course:
                        return True
            return False

        filtered = [c for c in filtered if matches_career(c)]

    # ----- Budget filter (simple substring match on 'fees') -----
    if budget:
        filtered = [
            c for c in filtered
            if budget in str(c.get("fees", "")).lower()
        ]

    return jsonify(filtered)

@app.route("/chatbot")
def chatbot():
    return render_template("chatbot.html")

@app.route("/api/chat", methods=["POST"])
def chat():
    data = request.get_json()
    user_message = data.get("message", "")

    if GROQ_AVAILABLE:
        try:
            response = groq_client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": "You are a helpful career counselor assistant. Provide concise, actionable career advice."},
                    {"role": "user", "content": user_message}
                ],
                temperature=0.7,
                max_tokens=900
            )
            bot_response = response.choices[0].message.content
        except Exception as e:
            bot_response = f"I'm having trouble connecting. Error: {str(e)}"
    else:
        bot_response = "AI chat is currently unavailable. Please check your Groq API key configuration in the .env file."

    return jsonify({"response": bot_response})

@app.route("/activities")
def activities():
    return render_template("activities.html")

@app.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        data = request.get_json()
        return jsonify({"status": "success", "message": "Thank you for contacting us! We'll get back to you soon."})
    return render_template("contact.html")

@app.route("/analytics")
def analytics():
    try:
        if os.path.exists(ANALYTICS_FILE):
            with open(ANALYTICS_FILE, 'r') as f:
                analytics_data = json.load(f)
            sorted_data = sorted(analytics_data.items(), key=lambda x: x[1], reverse=True)
        else:
            sorted_data = []
    except:
        sorted_data = []

    return render_template("analytics.html", analytics=sorted_data)

@app.route("/download-pdf", methods=["POST"])
def download_pdf():
    data = request.get_json()
    token = data.get('token')
    user_details = data.get('userDetails', {})

    payload = read_share_token(token)
    if not payload:
        return jsonify({"error": "Invalid token"}), 400

    pdf_buffer = generate_beautiful_pdf(
        payload.get("attributes", {}),
        payload.get("top10", []),
        user_details
    )

    pdf_base64 = base64.b64encode(pdf_buffer.read()).decode('utf-8')

    return jsonify({
        "pdf": pdf_base64,
        "filename": f"career_report_{user_details.get('name', 'user').replace(' ', '_')}.pdf"
    })

# ── PORTFOLIO ROUTES ─────────────────────────────────────────────

@app.route("/portfolio")
def portfolio():
    return render_template("portfolio.html")

@app.route("/api/portfolio_suggest", methods=["POST"])
def portfolio_suggest():
    data = request.get_json() or {}

    name = (data.get("name") or "").strip()
    career_goal = (data.get("career_goal") or "").strip()
    strengths = (data.get("strengths") or "").strip()
    achievements = (data.get("achievements") or "").strip()

    if not GROQ_AVAILABLE:
        return jsonify({"error": "Profile helper is not available right now."}), 503

    try:
        prompt = f"""
You are helping a student create a short portfolio / resume profile.

Student name: {name or "N/A"}
Career goal / target field: {career_goal or "N/A"}
Key strengths / skills: {strengths or "N/A"}
Notable achievements / activities: {achievements or "N/A"}

1) Write a 3–4 sentence About Me paragraph in simple, confident language.
2) Then write 3–5 bullet points for Highlights that look good on a student resume.

Do NOT mention that you are an AI or that this is generated. Just return the text.
"""

        response = groq_client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {
                    "role": "system",
                    "content": "You are a helpful career counselor and resume coach for students in India.",
                },
                {"role": "user", "content": prompt},
            ],
            max_tokens=400,
            temperature=0.7,
        )

        text = response.choices[0].message.content.strip()
        return jsonify({"suggestions": text})

    except Exception as e:
        print("Portfolio AI error:", e)
        return jsonify({"error": "Could not prepare your profile. Please try again."}), 500


def generate_portfolio_pdf(portfolio):
    """Generate a professional, polished PDF portfolio"""
    buffer = BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=50,
        leftMargin=50,
        topMargin=50,
        bottomMargin=50
    )
    elements = []

    styles = getSampleStyleSheet()

    # Custom styles
    name_style = ParagraphStyle(
        "NameStyle",
        parent=styles["Heading1"],
        fontSize=28,
        textColor=colors.HexColor("#4a6cf7"),
        spaceAfter=6,
        fontName="Helvetica-Bold"
    )
    goal_style = ParagraphStyle(
        "GoalStyle",
        parent=styles["Normal"],
        fontSize=12,
        textColor=colors.HexColor("#64748b"),
        spaceAfter=14,
        fontName="Helvetica-Oblique"
    )
    divider_style = ParagraphStyle(
        "DividerStyle",
        parent=styles["Normal"],
        fontSize=9,
        spaceAfter=12,
        textColor=colors.HexColor("#e5e7eb")
    )
    section_title = ParagraphStyle(
        "SectionTitle",
        parent=styles["Heading2"],
        fontSize=14,
        textColor=colors.HexColor("#1e293b"),
        spaceAfter=8,
        spaceBefore=8,
        fontName="Helvetica-Bold",
        borderPadding=0
    )
    body_text = ParagraphStyle(
        "BodyText",
        parent=styles["Normal"],
        fontSize=11,
        leading=15,
        textColor=colors.HexColor("#334155"),
        spaceAfter=6
    )
    bullet_text = ParagraphStyle(
        "BulletText",
        parent=styles["Normal"],
        fontSize=11,
        leading=14,
        textColor=colors.HexColor("#334155"),
        leftIndent=20,
        spaceAfter=4
    )

    # Header section
    name = portfolio.get("name", "Student")
    goal = portfolio.get("career_goal", "").strip()

    elements.append(Paragraph(name, name_style))
    if goal:
        elements.append(Paragraph(f"<i>Aspiring {goal}</i>", goal_style))

    # Contact info
    contact_items = []
    if portfolio.get("email"):
        contact_items.append(portfolio["email"])
    if portfolio.get("phone"):
        contact_items.append(portfolio["phone"])
    if portfolio.get("location"):
        contact_items.append(portfolio["location"])

    if contact_items:
        contact_text = " • ".join(contact_items)
        elements.append(Paragraph(contact_text, ParagraphStyle(
            "ContactText",
            parent=styles["Normal"],
            fontSize=10,
            textColor=colors.HexColor("#94a3b8"),
            spaceAfter=14
        )))

    # Thin divider
    elements.append(Spacer(1, 2))
    divider_table = Table([[""]], colWidths=[doc.width])
    divider_table.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, 0), 1, colors.HexColor("#e5e7eb")),
    ]))
    elements.append(divider_table)
    elements.append(Spacer(1, 12))

    # About Me section
    about = (portfolio.get("about_me") or "").strip()
    if about:
        elements.append(Paragraph("About Me", section_title))
        for line in about.split("\n"):
            if line.strip():
                elements.append(Paragraph(line.strip(), body_text))
        elements.append(Spacer(1, 8))

    # Highlights section
    highlights = (portfolio.get("highlights") or "").strip()
    if highlights:
        elements.append(Paragraph("Key Highlights", section_title))
        bullet_lines = [l.strip() for l in highlights.split("\n") if l.strip()]
        for line in bullet_lines:
            text = line.lstrip("-•").strip()
            if text:
                elements.append(Paragraph(text, bullet_text))
        elements.append(Spacer(1, 8))

    # Strengths section
    strengths = (portfolio.get("strengths") or "").strip()
    if strengths:
        elements.append(Paragraph("Strengths & Skills", section_title))
        elements.append(Paragraph(strengths, body_text))
        elements.append(Spacer(1, 8))

    # Achievements section
    ach = (portfolio.get("achievements") or "").strip()
    if ach:
        elements.append(Paragraph("Achievements & Activities", section_title))
        elements.append(Paragraph(ach, body_text))
        elements.append(Spacer(1, 8))

    # Projects section
    projects = (portfolio.get("projects") or "").strip()
    if projects:
        elements.append(Paragraph("Notable Projects", section_title))
        elements.append(Paragraph(projects, body_text))
        elements.append(Spacer(1, 8))

    # Education section
    education = (portfolio.get("education") or "").strip()
    institution = (portfolio.get("institution") or "").strip()
    stream = (portfolio.get("stream") or "").strip()

    if education or institution or stream:
        elements.append(Paragraph("Education", section_title))
        if education:
            elements.append(Paragraph(f"<b>Level:</b> {education}", body_text))
        if institution:
            elements.append(Paragraph(f"<b>Institution:</b> {institution}", body_text))
        if stream:
            elements.append(Paragraph(f"<b>Stream:</b> {stream}", body_text))
        elements.append(Spacer(1, 8))

    # Languages & Links
    languages = (portfolio.get("languages") or "").strip()
    links = (portfolio.get("links") or "").strip()

    if languages or links:
        elements.append(Paragraph("Additional Info", section_title))
        if languages:
            elements.append(Paragraph(f"<b>Languages:</b> {languages}", body_text))
        if links:
            elements.append(Paragraph(f"<b>Portfolio:</b> {links}", body_text))

    doc.build(elements)
    buffer.seek(0)
    return buffer


@app.route("/portfolio/pdf", methods=["POST"])
def portfolio_pdf():
    """Generate and download portfolio PDF"""
    data = request.get_json() or {}

    # Parse suggestions into About + Highlights
    suggestions = (data.get("suggestions") or "").strip()
    lines = [l.strip() for l in suggestions.split("\n") if l.strip()]

    about_lines = []
    bullet_lines = []
    for line in lines:
        if line.startswith(("-", "•")) or re.match(r"^\d+\.", line):
            bullet_lines.append(line)
        else:
            about_lines.append(line)

    portfolio_data = {
        "name": data.get("name", "Student"),
        "email": data.get("email", ""),
        "phone": data.get("phone", ""),
        "location": data.get("location", ""),
        "education": data.get("education", ""),
        "institution": data.get("institution", ""),
        "stream": data.get("stream", ""),
        "career_goal": data.get("career_goal", ""),
        "strengths": data.get("strengths", ""),
        "achievements": data.get("achievements", ""),
        "projects": data.get("projects", ""),
        "languages": data.get("languages", ""),
        "links": data.get("links", ""),
        "about_me": "\n".join(about_lines),
        "highlights": "\n".join(bullet_lines),
    }

    pdf_buffer = generate_portfolio_pdf(portfolio_data)
    filename = f"{(portfolio_data['name'] or 'Student').replace(' ', '_')}_Portfolio.pdf"

    return send_file(
        pdf_buffer,
        as_attachment=True,
        download_name=filename,
        mimetype="application/pdf",
    )


if __name__ == "__main__":
    print("="*70)
    print("CAREER COMPASS - Simplified Version (NO SALARY)")
    print("="*70)
    print(f"✓ Careers loaded: {len(careers_data)}")
    print(f"✓ Questions: {len(questions)}")
    print(f"✓ Groq AI: {'ENABLED' if GROQ_AVAILABLE else 'DISABLED'}")
    print(f"✓ Colleges: {len(colleges_data)}")
    print("="*70)
    print("🌐 Server running on: http://localhost:5001")
    print("="*70)
    app.run(debug=True, host='0.0.0.0', port=5001)

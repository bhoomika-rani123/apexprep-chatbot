/**
 * ApexPrep Testing & Admissions Academy - Custom Knowledge Base
 * Works directly over file:// and http:// without CORS issues.
 */
window.APEXPREP_KB = {
  businessInfo: {
    name: "ApexPrep Testing & Admissions Academy",
    tagline: "University Admission Tests, Entry Tests & Competitive Exam Preparation",
    phone: "+1 (800) 555-0194 / +92-51-555-0148",
    email: "admissions@apexprep.edu",
    website: "https://apexprep.edu",
    counselingHours: "Monday – Saturday, 9:00 AM – 8:00 PM",
    campuses: [
      "Main Academic Center (Gulberg / Sector F-8)",
      "Downtown Study Hub",
      "Live Online Interactive Campus (Global)"
    ],
    freeDiagnosticInfo:
      "Every prospective student receives one complimentary 45-minute diagnostic assessment and a 1-on-1 study roadmap consultation."
  },

  durationProfiles: {
    short: {
      key: "short",
      label: "Short-Form / Rapid Paper",
      maxMinutes: 60,
      answerStyle: "Concise & High-Yield",
      description:
        "Paper duration is 60 minutes or less. Responses are kept brief, bullet-focused, and geared toward rapid recall and strict time-per-question speed."
    },
    medium: {
      key: "medium",
      label: "Standard-Length Paper",
      maxMinutes: 120,
      answerStyle: "Balanced & Structured",
      description:
        "Paper duration is between 61 and 120 minutes. Responses provide balanced structure, key facts, and sectional time-management guidance."
    },
    long: {
      key: "long",
      label: "Extended / Comprehensive Paper",
      maxMinutes: 999,
      answerStyle: "Detailed & Analytical",
      description:
        "Paper duration exceeds 120 minutes. Responses provide thorough explanations, complete breakdowns, multi-stage prep plans, and endurance pacing strategies."
    }
  },

  programs: [
    {
      id: "eng-cs",
      name: "Engineering & Computer Science Entry Prep",
      shortName: "Engineering & CS",
      aliases: [
        "engineering", "computer science", "cs", "software engineering", "ai",
        "artificial intelligence", "data science", "electrical", "mechanical",
        "civil", "ecat", "net", "nust", "fast", "giki", "uet", "bs cs", "bse", "be"
      ],
      testsCovered: ["NUST NET", "ECAT", "FAST-NUCES Entry Test", "GIKI Admission Test", "Digital SAT (Math & RW)"],
      overview:
        "Intensive quantitative, analytical, physics, and computer science/chemistry preparation tailored for top engineering and computing university entry tests.",
      subjects: ["Mathematics / Quantitative Reasoning", "Physics", "Chemistry or Computer Science", "English & Analytical IQ"],
      typicalPaperDuration: "120–180 minutes (100–200 MCQs depending on university)",
      admissionRequirements: [
        "Minimum 60%–65% aggregate in HSSC / FSc (Pre-Engineering or ICS) or A-Levels equivalence",
        "Mathematics & Physics are mandatory for Engineering; Mathematics is mandatory for Computer Science",
        "Valid National ID / B-Form / Passport and recent academic transcripts"
      ],
      fee: {
        standard: "$240 (PKR 32,000) for full 10-week regular batch",
        fastTrack: "$185 (PKR 24,000) for 5-week intensive crash batch",
        mockSeriesOnly: "$55 (PKR 7,000) for 12 full-length CBT simulated mocks"
      },
      schedule: {
        batches: "Morning (9:00 AM – 11:30 AM), Evening (4:30 PM – 7:00 PM), Weekend (Sat–Sun 10:00 AM – 2:30 PM)",
        upcomingStarts: "1st and 15th of every month; Fast-Track crash batches start 6 weeks before major test windows",
        duration: "10 weeks regular / 5 weeks fast-track"
      },
      recommendedServices: [
        "10-Week NET/ECAT Complete Mastery Course",
        "CBT Computer-Based Mock Test Simulator (12 Mocks)",
        "1-on-1 Quantitative Speed Coaching"
      ]
    },
    {
      id: "medical",
      name: "Medical & Health Sciences Entry Prep",
      shortName: "Medical / MBBS / BDS",
      aliases: [
        "medical", "mbbs", "bds", "mdcat", "mcat", "aku", "nums", "pharmacy",
        "doctor", "health sciences", "pre-medical", "biology", "dentistry"
      ],
      testsCovered: ["MDCAT", "AKU Entry Test", "NUMS Admission Test", "MCAT (International)"],
      overview:
        "High-precision syllabus coverage for Biology, Chemistry, Physics, English, and Logical Reasoning with daily timed MCQ drills.",
      subjects: ["Biology (40–45% weightage)", "Chemistry", "Physics", "English & Logical Reasoning", "Science Reasoning (for AKU/MCAT)"],
      typicalPaperDuration: "150–210 minutes (180–200 MCQs; MCAT up to 7.5 hours)",
      admissionRequirements: [
        "Minimum 60%–65% in FSc Pre-Medical / A-Levels (Biology, Chemistry, Physics)",
        "Minimum qualifying MDCAT/entrance score as mandated by medical council/university",
        "Original academic certificates, equivalence (for O/A Levels), and photo ID"
      ],
      fee: {
        standard: "$260 (PKR 35,000) for 12-week comprehensive batch",
        fastTrack: "$195 (PKR 26,000) for 6-week high-yield revision batch",
        mockSeriesOnly: "$60 (PKR 7,500) for 15 full-length proctored mock exams"
      },
      schedule: {
        batches: "Morning (8:30 AM – 11:30 AM), Afternoon (2:00 PM – 5:00 PM), Online Live Evening (6:00 PM – 8:30 PM)",
        upcomingStarts: "New cohorts open every 3 weeks; dedicated AKU & MDCAT summer cohorts start May & July",
        duration: "12 weeks regular / 6 weeks intensive"
      },
      recommendedServices: [
        "12-Week MDCAT & NUMS Mastery Program",
        "AKU Science Reasoning & Math Workshop",
        "Weekly Proctored OMR Mock Series"
      ]
    },
    {
      id: "business-ug",
      name: "Undergraduate Business, Economics & Liberal Arts",
      shortName: "Business / BBA / Social Sciences",
      aliases: [
        "bba", "business", "economics", "accounting", "finance", "lums", "lcat",
        "iba", "sat", "social sciences", "liberal arts", "management", "acf"
      ],
      testsCovered: ["Digital SAT", "LUMS LCAT", "IBA Aptitude Test", "NAT-IE / NAT-IA"],
      overview:
        "Targeted coaching for Digital SAT Reading/Writing & Adaptive Math, essay writing, and university-specific business aptitude exams.",
      subjects: ["Adaptive Quantitative Math", "Reading Comprehension & Grammar", "Critical Reasoning & Essay Writing"],
      typicalPaperDuration: "120–134 minutes (Digital SAT is 2h 14m; IBA/LCAT 120–150m)",
      admissionRequirements: [
        "Minimum 60%–70% in Matric/O-Levels and HSSC/A-Levels (varies by university)",
        "Competitive SAT score (typically 1300–1480+ for top selective universities) or clearing LCAT/IBA test",
        "Personal statement / extracurricular profile & teacher recommendations (for holistic admissions)"
      ],
      fee: {
        standard: "$230 (PKR 30,000) for 8-week SAT/LCAT/IBA batch",
        fastTrack: "$170 (PKR 22,000) for 4-week Score Booster",
        mockSeriesOnly: "$50 (PKR 6,500) for 10 adaptive digital mocks"
      },
      schedule: {
        batches: "Evening (5:00 PM – 7:00 PM), Weekend (Sat–Sun 11:00 AM – 2:00 PM)",
        upcomingStarts: "Aligned 8 weeks ahead of March, May, June, August, October & December SAT dates",
        duration: "8 weeks regular / 4 weeks score booster"
      },
      recommendedServices: [
        "Digital SAT 1450+ Adaptive Prep",
        "IBA & LUMS LCAT Dual Track",
        "Personal Statement & Interview Prep Clinic"
      ]
    },
    {
      id: "grad-ms-mba",
      name: "Graduate & Postgraduate Admissions (MS / PhD / MBA)",
      shortName: "Graduate (GRE / GMAT / GAT)",
      aliases: [
        "ms", "mphil", "phd", "mba", "graduate", "postgraduate", "masters",
        "gre", "gmat", "gat", "gat general", "gat subject", "hec"
      ],
      testsCovered: ["GRE General", "GMAT Focus Edition", "GAT General", "GAT Subject"],
      overview:
        "Advanced verbal reasoning, data insights, quantitative problem-solving, and analytical writing for domestic MS/PhD and global MBA/MS applications.",
      subjects: ["Quantitative Reasoning", "Verbal Reasoning / Data Insights", "Analytical Writing Assessment (AWA)"],
      typicalPaperDuration: "118–135 minutes (GRE ~1h 58m; GMAT Focus 2h 15m; GAT 120m)",
      admissionRequirements: [
        "16 years of education (BS/BA Hons/BE) with minimum 2.5/4.0 CGPA (3.0+ preferred for top programs)",
        "Valid GRE (typically 305–325+) or GAT General (50+ / 60+ for PhD) or GMAT Focus (615+)",
        "Statement of Purpose (SOP), CV, and 2–3 academic/professional reference letters"
      ],
      fee: {
        standard: "$275 (PKR 36,000) for 8-week GRE/GMAT batch",
        gatTrack: "$135 (PKR 18,000) for 5-week GAT General/Subject batch",
        mockSeriesOnly: "$65 (PKR 8,000) for 8 adaptive computer-delivered mocks"
      },
      schedule: {
        batches: "Evening (6:30 PM – 8:30 PM Mon–Thu), Weekend Executive (Sat–Sun 2:00 PM – 5:30 PM)",
        upcomingStarts: "Rolling monthly intakes; private 1-on-1 tutoring starts any Monday",
        duration: "8 weeks (GRE/GMAT) / 5 weeks (GAT)"
      },
      recommendedServices: [
        "GRE 320+ Quant & Verbal Intensive",
        "GMAT Focus Data Insights Bootcamp",
        "Graduate SOP & Scholarship Review"
      ]
    },
    {
      id: "english-intl",
      name: "English Proficiency & Study Abroad Tests",
      shortName: "IELTS / TOEFL / DET",
      aliases: [
        "ielts", "toefl", "duolingo", "det", "english", "study abroad",
        "uk", "usa", "canada", "australia", "germany", "band 7", "band 8"
      ],
      testsCovered: ["IELTS Academic", "IELTS General", "TOEFL iBT", "Duolingo English Test"],
      overview:
        "4-module mastery (Listening, Reading, Writing, Speaking) with daily scored speaking interviews and line-by-line essay feedback.",
      subjects: ["Academic Reading", "Task 1 & Task 2 Writing", "Listening Strategies", "1-on-1 Mock Speaking Interviews"],
      typicalPaperDuration: "60–165 minutes (Duolingo 60m; TOEFL iBT ~116m; IELTS ~165m)",
      admissionRequirements: [
        "Valid passport (mandatory for official IELTS/TOEFL registration)",
        "Target band/score depends on university (typically IELTS 6.5–7.5 or TOEFL 90–105)",
        "No minimum prior academic degree required to sit the exam"
      ],
      fee: {
        standard: "$160 (PKR 21,000) for 6-week full 4-module batch",
        fastTrack: "$115 (PKR 15,000) for 3-week express speaking & writing clinic",
        mockSeriesOnly: "$40 (PKR 5,000) for 6 full mocks + 4 speaking evaluations"
      },
      schedule: {
        batches: "Morning (10:00 AM – 12:00 PM), Evening (5:30 PM – 7:30 PM), Weekend (Sat–Sun)",
        upcomingStarts: "Every alternate Monday",
        duration: "6 weeks regular / 3 weeks express"
      },
      recommendedServices: [
        "IELTS Band 7.5+ Complete Course",
        "1-on-1 Speaking & Writing Evaluation Pack",
        "TOEFL iBT Integrated Tasks Workshop"
      ]
    },
    {
      id: "competitive-civil",
      name: "Competitive & Civil Service Examinations",
      shortName: "CSS / PMS / Competitive Exams",
      aliases: [
        "css", "pms", "fpsc", "ppsc", "civil service", "competitive",
        "one paper", "general knowledge", "current affairs", "government exam"
      ],
      testsCovered: ["CSS MPT & Written", "PMS", "FPSC/PPSC One-Paper Screening"],
      overview:
        "Structured preparation for compulsory and optional papers, precis & composition, current affairs, and evaluated essay writing.",
      subjects: ["English Essay & Precis", "Current Affairs & Pakistan Affairs", "General Science & Ability", "Optional Subject Clusters"],
      typicalPaperDuration: "120–180 minutes per paper (MPT 200 mins; Written papers 180 mins each)",
      admissionRequirements: [
        "Bachelor's degree (14/16 years, at least 2nd division) from a recognized university",
        "Age limit typically 21–30 years (with admissible relaxation per government rules)",
        "Clearing MPT preliminary screening test before written examination"
      ],
      fee: {
        standard: "$320 (PKR 42,000) for 16-week Full CSS/PMS Batch (Compulsory + 3 Optionals)",
        screeningBatch: "$110 (PKR 14,500) for 6-week MPT / One-Paper Screening Batch",
        evaluationOnly: "$75 (PKR 9,500) for Weekly Essay & Precis Evaluation Series"
      },
      schedule: {
        batches: "Evening (5:00 PM – 8:00 PM), Weekend Intensive (Sat–Sun 9:30 AM – 3:30 PM)",
        upcomingStarts: "Quarterly intakes (January, April, July, October)",
        duration: "16 weeks full / 6 weeks screening"
      },
      recommendedServices: [
        "16-Week CSS/PMS Comprehensive Program",
        "Weekly Evaluated Essay & Precis Clinic",
        "MPT & One-Paper MCQ Bootcamp"
      ]
    }
  ],

  universities: [
    {
      name: "NUST (National University of Sciences & Technology)",
      aliases: ["nust", "national university of sciences and technology"],
      acceptedTests: ["NUST NET (Series I–IV)", "SAT (for limited seats)"],
      programs: ["Engineering", "Computer Science / AI", "Business (NBS)", "Architecture"],
      typicalDuration: "180 minutes (200 MCQs)",
      requirementsSummary: "Minimum 60% in Matric & FSc/A-Levels; NET carries 75% weightage in final merit.",
      prepTrackId: "eng-cs"
    },
    {
      name: "LUMS (Lahore University of Management Sciences)",
      aliases: ["lums", "lahore university of management sciences"],
      acceptedTests: ["Digital SAT", "LUMS LCAT", "GRE / GMAT (Graduate)"],
      programs: ["Computer Science", "Engineering", "Business & Economics (SDSB)", "Law & Humanities"],
      typicalDuration: "134 minutes (Digital SAT) or ~150 minutes (LCAT)",
      requirementsSummary: "Minimum 70% in Matric/FSc (or 8 B's in O-Levels + BBC in A-Levels), holistic review, essays & recommendations.",
      prepTrackId: "business-ug"
    },
    {
      name: "FAST-NUCES",
      aliases: ["fast", "fast-nuces", "nuces", "fast university"],
      acceptedTests: ["FAST-NU Admission Test", "Digital SAT", "NTS NAT-ICS"],
      programs: ["Computer Science", "Software Engineering", "AI & Cyber Security", "Electrical Engineering", "BBA"],
      typicalDuration: "120 minutes (Adaptive CBT with negative marking)",
      requirementsSummary: "Minimum 60% in Matric & 50%–60% in HSSC with Mathematics; strong weightage on NU Test Math & IQ.",
      prepTrackId: "eng-cs"
    },
    {
      name: "GIKI (Ghulam Ishaq Khan Institute)",
      aliases: ["giki", "ghulam ishaq khan"],
      acceptedTests: ["GIKI Admission Test"],
      programs: ["Engineering", "Computer Science", "Data Science", "Management Sciences"],
      typicalDuration: "120–150 minutes (Mathematics, Physics, English)",
      requirementsSummary: "Minimum 60% in HSSC (Math & Physics) or equivalent A-Levels; merit determined heavily by GIKI test score.",
      prepTrackId: "eng-cs"
    },
    {
      name: "Aga Khan University (AKU)",
      aliases: ["aku", "aga khan", "aga khan university"],
      acceptedTests: ["AKU Admission Test"],
      programs: ["MBBS", "Nursing", "Biological Sciences"],
      typicalDuration: "180 minutes (Biology, Chemistry, Physics, Science & Math Reasoning)",
      requirementsSummary: "Minimum 70% in FSc Pre-Medical / A-Levels plus strong AKU test performance & two-stage interview.",
      prepTrackId: "medical"
    },
    {
      name: "IBA Karachi",
      aliases: ["iba", "iba karachi", "institute of business administration"],
      acceptedTests: ["IBA Aptitude Test", "Digital SAT (exemption threshold applies)"],
      programs: ["BBA", "Accounting & Finance", "Computer Science", "Economics & Math"],
      typicalDuration: "120–135 minutes (Math & English)",
      requirementsSummary: "Minimum 60%–65% in HSSC/A-Levels; requires clearing both Math and English cutoffs plus interview.",
      prepTrackId: "business-ug"
    },
    {
      name: "UET (University of Engineering & Technology)",
      aliases: ["uet", "uet lahore", "uet taxila"],
      acceptedTests: ["ECAT"],
      programs: ["Civil, Mechanical, Electrical, Chemical Engineering", "Computer Science"],
      typicalDuration: "100 minutes (100 MCQs with negative marking)",
      requirementsSummary: "Minimum 60% in FSc Pre-Engineering/ICS + ECAT score (33% weightage).",
      prepTrackId: "eng-cs"
    },
    {
      name: "MIT / Stanford / Harvard / Oxford (International Selective Universities)",
      aliases: ["mit", "stanford", "harvard", "oxford", "cambridge", "uc berkeley", "caltech", "imperial", "toronto", "uoft"],
      acceptedTests: ["Digital SAT / ACT", "GRE / GMAT (Graduate)", "IELTS Academic / TOEFL iBT", "Subject Tests (e.g., Oxford MAT/PAT/TSA)"],
      programs: ["Undergraduate STEM & Humanities", "MS / PhD / MBA"],
      typicalDuration: "SAT 134m; GRE 118m; IELTS 165m; Oxford MAT/PAT 150m",
      requirementsSummary: "Top academic GPA/A-Levels, high standardized test scores (SAT 1500+ / GRE 325+ / IELTS 7.0–7.5), essays, and interviews.",
      prepTrackId: "english-intl"
    }
  ],

  registrationProcedure: {
    steps: [
      "Step 1 — Free Diagnostic & Counseling: Take a 45-minute baseline test online or on-campus to identify your starting score and target program.",
      "Step 2 — Program & Batch Selection: Choose your exam track (e.g., NET, MDCAT, SAT, GRE, IELTS, CSS) and preferred timing (Morning, Evening, Weekend, or Online Live).",
      "Step 3 — Application Submission: Fill out the 3-minute online registration form or submit the physical form at the campus front desk with 1 passport photo and ID copy.",
      "Step 4 — Fee Settlement: Pay via bank challan, debit/credit card, online transfer, or installment plan (50% upfront, 50% after 3 weeks).",
      "Step 5 — LMS Activation & Orientation: Receive your ApexPrep Student ID, LMS portal login, printed/digital study modules, and diagnostic feedback within 24 hours."
    ],
    documentsRequired: [
      "Copy of National ID / B-Form / Passport",
      "Latest academic transcript or mark sheet (Matric/O-Levels/FSc/BS)",
      "1 recent passport-size photograph (digital upload supported)"
    ],
    officialExamNote:
      "Note: ApexPrep prepares you for the exam and assists with form-filling guidance, while official exam registration fees (e.g., College Board SAT, ETS GRE, British Council IELTS, or university portals) are paid directly to the respective testing body."
  },

  feesOverview: {
    summary:
      "Program fees range from $110 (PKR 14,500) for screening/express tracks to $320 (PKR 42,000) for full multi-month competitive exam cohorts. Mock-test-only bundles start at $40 (PKR 5,000).",
    discountsAndAid: [
      "10% Early-Bird Discount when registering at least 14 days before batch start",
      "15%–50% Merit Scholarships for students with 85%+ prior academic score or top diagnostic test rank",
      "2-Installment Plan available on all regular batches at 0% markup"
    ],
    refundPolicy:
      "Full 100% tuition refund if requested within the first 5 calendar days (or before the 3rd class); 50% refund up to Day 10. Study material kits once issued are non-refundable."
  },

  faqs: [
    {
      q: "Do you offer both online and in-person classes?",
      a: "Yes. All test prep courses run in three formats: On-Campus In-Person, Live Interactive Online (Zoom + Digital Whiteboard), and Hybrid (attend on-campus or switch to live online anytime)."
    },
    {
      q: "What if I miss a live class?",
      a: "Every lecture is recorded in HD and uploaded to your ApexPrep LMS portal within 2 hours, along with annotated lecture slides and daily practice quizzes."
    },
    {
      q: "Is there a score improvement guarantee?",
      a: "Students who maintain at least 85% attendance and complete all scheduled full-length mocks qualify for a free repeat crash batch if they do not achieve their target milestone."
    },
    {
      q: "Are calculators allowed in entry tests?",
      a: "It depends on the exam: Digital SAT (built-in Desmos graphing calculator), GRE (built-in on-screen basic calculator), NUST NET / ECAT / MDCAT / FAST (no calculators allowed — mental math & estimation drills are taught in our courses)."
    },
    {
      q: "Can I take only the mock test series without joining full classes?",
      a: "Yes! Standalone Mock Test Series packages ($40–$65 / PKR 5,000–8,000) include proctored CBT or OMR exams, detailed analytics reports, and solution walkthroughs."
    },
    {
      q: "How long does it take to prepare for an entry test?",
      a: "Typically 8–12 weeks for comprehensive mastery (SAT, GRE, NET, MDCAT), 4–6 weeks for intensive fast-track revision, and 12–16 weeks for CSS/PMS competitive exams."
    },
    {
      q: "Can ApexPrep help me choose which university or test fits my profile?",
      a: "Yes! Share your target program, university, and exam duration here, or book a free 1-on-1 counseling session for personalized university shortlisting."
    }
  ],

  outOfScopeRules: [
    {
      category: "Leaked papers / cheating / proxy test-taking",
      keywords: ["leak", "leaked paper", "cheat", "proxy", "buy certificate", "fake score", "hack exam"],
      response:
        "ApexPrep strictly adheres to academic integrity. We cannot provide leaked exam papers, proxy test-takers, or unauthorized exam shortcuts. We can, however, help you boost your authentic score rapidly through targeted diagnostic mocks and high-yield strategies."
    },
    {
      category: "Visa, immigration, or legal advice",
      keywords: ["visa", "embassy", "immigration", "asylum", "work permit", "legal advice", "lawyer"],
      response:
        "Visa processing, immigration rules, and legal counsel are outside ApexPrep's educational testing and admission-prep scope. For university testing requirements (like IELTS/TOEFL/GRE/SAT) needed before applying, I would be glad to help!"
    },
    {
      category: "Unrelated general topics",
      keywords: ["weather", "recipe", "cook", "football", "cricket score", "stock market", "crypto", "bitcoin", "movie", "song lyrics", "write python code"],
      response:
        "I am specialized exclusively in ApexPrep's educational testing services, university admission requirements, test prep programs, fees, schedules, and exam strategies, so I cannot assist with unrelated general topics."
    }
  ]
};

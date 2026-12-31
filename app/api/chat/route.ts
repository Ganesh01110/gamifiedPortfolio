import { NextRequest, NextResponse } from 'next/server';
import profileData from '@/src/data/profile.json';
import projectsData from '@/src/data/projects.json';
import productionProjectsData from '@/src/data/productionProjects.json';
import educationData from '@/src/data/education.json';
import skillsData from '@/src/data/skills.json';

// Intelligent grounded response engine for 100% reliable responses
function getLocalGroundedResponse(prompt: string): string {
    const q = prompt.toLowerCase();

    // Check for off-topic queries
    const offTopicKeywords = [
        'recipe', 'cook', 'politics', 'president', 'weather', 'stock',
        'movie', 'song', 'joke', 'poem', 'write a story', 'who won', 'crypto', 'bitcoin'
    ];
    if (offTopicKeywords.some(k => q.includes(k))) {
        return "I am Ganesh Sahu's Portfolio Assistant. I can only assist you with questions regarding Ganesh's background, technical skills, projects, experience, and contact information. Feel free to ask about his work!";
    }

    // 1. Hospital Management System (Hospitex HMS)
    if (q.includes('hms') || q.includes('hospital') || q.includes('hospitex')) {
        const hospitex = productionProjectsData.professionalProjects.find(p => p.id === 'prod-hospitex');
        const exp = profileData.experience[1] || profileData.experience[0];
        return `🏥 **Hospitex HMS (Enterprise Healthcare Platform)**\n\n` +
            `• **Live SaaS**: ${hospitex?.liveLink || 'https://hospitex.techxpt.in'}\n` +
            `• **Scale**: 106 DB Tables, 52 Compatibility Views, 226 Indexes across 7+ Role Portals (Admin, Doctor, Receptionist, Nurse eMAR, Lab, Radiologist, Pharmacy).\n` +
            `• **Key Features**:\n` +
            `  - Granular Control from Settings (6 branding uploaders, modular tabs), Dynamic Theme Change Engine (\`dynamic_theme.css\`), & A4 Dynamic Bin-Packing Print Engine.\n` +
            `  - Advanced Bed Occupancy Engine, 360° Patient Clinical Dossier, AB-PMJAY / Gopabandhu Yojana claims & 5-Way Pharmacy Stock Sync.\n` +
            `  - Role-based IP Whitelisting, Audit Logs, plus prior Node/WebSocket \`CLOSE_WAIT\` socket engineering (${exp.duration}).`;
    }

    // 1b. Rotiwala (Live Real-Life Restaurant)
    if (q.includes('rotiwala') || q.includes('restaurant') || q.includes('khata') || q.includes('pos')) {
        const rotiwala = productionProjectsData.professionalProjects.find(p => p.id === 'prod-rotiwala');
        return `🍽️ **${rotiwala?.name}**\n\n` +
            `• **Live URL**: ${rotiwala?.liveLink}\n` +
            `• **Status**: Live Production in a real-life restaurant in Rayagada, Odisha.\n` +
            `• **End-to-End Business Logic**: Live menu with low-stock alerts, QR table/menu scanning, WhatsApp order relay, Walk-in Thermal POS with COGS snapshotting, Chef Daily Menu Planning, Customer Khata (Credit Ledger), and Dual P&L Analytics.\n` +
            `• **Tech Stack**: ${rotiwala?.techStack.join(', ')}`;
    }

    // 1c. Vision Humanity NGO
    if (q.includes('vision') || q.includes('humanity') || q.includes('ngo') || q.includes('chalisa')) {
        const vh = productionProjectsData.professionalProjects.find(p => p.id === 'prod-vision-humanity');
        return `🕊️ **${vh?.name}**\n\n` +
            `• **Live URL**: ${vh?.liveLink}\n` +
            `• **Impact**: 83.2% footprint optimization (104.5 MB / 27,150 files → 17.59 MB / 180 files), zero-dependency native PHP cURL Google OAuth2, parameterized SQL hardening, and Odia/Hindi/English Hanuman Chalisa tracker.\n` +
            `• **Tech Stack**: ${vh?.techStack.join(', ')}`;
    }

    // 1d. Biswal PathoLab
    if (q.includes('biswal') || q.includes('patho') || q.includes('lab')) {
        const lab = productionProjectsData.professionalProjects.find(p => p.id === 'prod-biswal-patholab');
        return `🧪 **${lab?.name}**\n\n` +
            `• **Live URL**: ${lab?.liveLink}\n` +
            `• **Key Features**: Keyboard-first Inline Batch Lab Result Entry (Tab/Enter flow + single Save All), appointment booking, doctor referrals, billing, and PDF reports.\n` +
            `• **Tech Stack**: ${lab?.techStack.join(', ')}`;
    }

    // 1e. School ERP / Automated QA / PG / Hotel / Transport
    if (q.includes('school') || q.includes('edumanage') || q.includes('pg') || q.includes('hotel') || q.includes('transport') || q.includes('qa')) {
        const suite = productionProjectsData.professionalProjects.find(p => p.id === 'prod-management-suite');
        const grouped = suite?.groupedSystems || [];
        const suiteList = grouped.map(s => `• **${s.name}** (${s.badge}): ${s.domain} — ${s.problemSolved}`).join('\n');
        return `🏫 **Enterprise Management Suite (School · Hotel · PG · Transport · Restaurant)**\n\n` +
            `• **School ERP Highlights**: Offline-first PWA, 14-Suite Browser E2E Automated QA Studio (525/525 checks passed), 6 calibrated print formats with HMAC verification, and CA/80G compliance.\n\n` +
            `**Grouped Management Systems**:\n${suiteList}`;
    }

    // 2. Sworm / Simulation
    if (q.includes('sworm') || q.includes('simulation') || q.includes('swarm')) {
        const sworm = projectsData.find(p => p.id === 'project-1') || projectsData[0];
        return `🌐 **${sworm.name}**\n\n` +
            `• **Description**: ${sworm.description}\n` +
            `• **Problem Solved**: ${sworm.problem}\n` +
            `• **Tech Stack**: ${sworm.techStack.join(', ')}\n` +
            `• **Repository**: ${sworm.repoLink}`;
    }

    // 3. Gamified Portfolio
    if (q.includes('gamified') || q.includes('rpg') || (q.includes('game') && !q.includes('parking'))) {
        const game = projectsData.find(p => p.id === 'project-2') || projectsData[1];
        return `🎮 **${game.name}**\n\n` +
            `• **Description**: ${game.description}\n` +
            `• **Features**: 2D Phaser battle scene, custom mobile controls, sound effects, and character selection.\n` +
            `• **Tech Stack**: ${game.techStack.join(', ')}\n` +
            `• **Live Demo**: ${game.liveLink}\n` +
            `• **Repository**: ${game.repoLink}`;
    }

    // 4. Fitness Tracker PWA
    if (q.includes('fitness') || q.includes('workout') || q.includes('pwa')) {
        const fit = projectsData.find(p => p.id === 'project-3') || projectsData[2];
        return `💪 **${fit.name}**\n\n` +
            `• **Description**: ${fit.description}\n` +
            `• **Key Features**: Workout streak visualization, health metrics, supplement tracking, PWA offline caching.\n` +
            `• **Tech Stack**: ${fit.techStack.join(', ')}\n` +
            `• **Live URL**: ${fit.liveLink}\n` +
            `• **Repository**: ${fit.repoLink}`;
    }

    // 5. Smart Car Parking System
    if (q.includes('parking') || q.includes('car') || q.includes('spring boot')) {
        const park = projectsData.find(p => p.id === 'project-4') || projectsData[3];
        return `🚗 **${park.name}**\n\n` +
            `• **Description**: ${park.description}\n` +
            `• **Highlights**: Real-time parking slot occupancy, automated fee calculation, entry/exit gates, and admin dashboard.\n` +
            `• **Tech Stack**: ${park.techStack.join(', ')}\n` +
            `• **Repository**: ${park.repoLink}`;
    }

    // 6. Library Management System
    if (q.includes('library') || q.includes('django') || q.includes('book')) {
        const lib = projectsData.find(p => p.id === 'project-5') || projectsData[4];
        return `📚 **${lib.name}**\n\n` +
            `• **Description**: ${lib.description}\n` +
            `• **Key Features**: Comprehensive CRUD for books/members, borrowing lifecycle, overdue tracking, and PostgreSQL database.\n` +
            `• **Tech Stack**: ${lib.techStack.join(', ')}\n` +
            `• **Repository**: ${lib.repoLink}`;
    }

    // 7. Docker & DevOps
    if (q.includes('docker') || q.includes('container') || q.includes('devops') || q.includes('ci/cd') || q.includes('pipeline')) {
        const dock = projectsData.find(p => p.id === 'project-6') || projectsData[5];
        return `🐳 **${dock.name} & DevOps Architecture**\n\n` +
            `• **Setup**: Multi-service Docker Compose orchestration, Next.js Standalone optimization, and GitHub Actions CI/CD pipelines.\n` +
            `• **Observability**: Real-time Prometheus metrics endpoint (\`/api/metrics\`) and Grafana monitoring stack.\n` +
            `• **Tech Stack**: ${dock.techStack.join(', ')}`;
    }

    // 8. General Projects Overview
    if (q.includes('project') || q.includes('work') || q.includes('portfolio') || q.includes('built') || q.includes('apps')) {
        const prodList = productionProjectsData.professionalProjects.slice(0, 6).map(p => `• **${p.name}** (${p.statusBadge}): ${p.description}${p.liveLink ? ` — ${p.liveLink}` : ''}`).join('\n\n');
        const list = projectsData.slice(0, 4).map(p => `• **${p.name}** (${p.category}): ${p.description}`).join('\n\n');
        return `Here are Ganesh Sahu's key production and engineering projects:\n\n${prodList}\n\n${list}\n\nAsk me about any specific project (e.g., Hospitex, Rotiwala, Vision Humanity, Biswal PathoLab, School ERP, Sworm) for details!`;
    }

    // 9. Experience / TechXPT / Taksh Software
    if (q.includes('experience') || q.includes('company') || q.includes('taksh') || q.includes('techxpt') || q.includes('intern') || q.includes('job') || q.includes('history')) {
        return `Ganesh has **1+ year of full-stack delivery** plus a **6-month internship** at **TechXPT (formerly Taksh Software)** (https://techxpt.com).\n\n` +
            `• **Full Stack Developer — TechXPT (05/2025 – Present)**: Built & shipped end-to-end PHP/MySQL and Next.js platforms (Hospitex HMS, Rotiwala live restaurant POS, Hotel/PG/School/Transport ERPs, Vision Humanity 83.2% optimization, Biswal PathoLab) with automated E2E QA and AI-augmented engineering (Antigravity & Claude).\n` +
            `• **Full Stack Developer Intern — Taksh Software (11/2024 – 05/2025)**: Built HMS modules with React, Node.js, WebSockets, and resolved server \`CLOSE_WAIT\` socket leaks.`;
    }

    // 10. Skills
    if (q.includes('skill') || q.includes('stack') || q.includes('language') || q.includes('frontend') || q.includes('backend')) {
        return `🛠️ **Ganesh's Core Technical Skills**:\n\n` +
            `• **Frontend**: ${skillsData.frontend.join(', ')}\n` +
            `• **Backend**: ${skillsData.backend.join(', ')}\n` +
            `• **DevOps & Cloud**: ${skillsData.devops.join(', ')}\n` +
            `• **Specializations**: System Design, Microservices, Agentic AI Workflows, WebSockets, High-Performance UI.`;
    }

    // 11. Who is Ganesh / Bio / Education
    if (q.includes('who') || q.includes('about') || q.includes('introduce') || q.includes('bio') || q.includes('ganesh') || q.includes('education') || q.includes('mca') || q.includes('ugc') || q.includes('degree')) {
        const eduSummary = educationData.map(e => `  - **${e.title}** (${e.year}) — ${e.score}, ${e.institution}`).join('\n');
        return `👋 **Ganesh Sahu** is a **${profileData.title}** based in India.\n\n` +
            `• **Bio**: ${profileData.bio}\n` +
            `• **Education & Qualifications**:\n${eduSummary}\n` +
            `• **Tagline**: "${profileData.tagline}"\n\n` +
            `Feel free to ask about his projects, skills, or experience!`;
    }

    // 12. Contact / Resume
    if (q.includes('contact') || q.includes('email') || q.includes('hire') || q.includes('reach') || q.includes('phone') || q.includes('linkedin') || q.includes('github') || q.includes('resume')) {
        return `📬 **Get in touch with Ganesh**:\n\n` +
            `• **Email**: ${profileData.contact.email}\n` +
            `• **Phone/WhatsApp**: ${profileData.contact.phone}\n` +
            `• **LinkedIn**: ${profileData.socials.linkedin}\n` +
            `• **GitHub**: ${profileData.socials.github}\n` +
            `• **Resume**: Click the "Resume" button on the hero section to view/download!`;
    }

    // Default polite response
    return `Hello! I'm Ganesh's AI Assistant. I can tell you about:\n` +
        `• **Featured Projects**: Hospital Management System (HMS), Sworm Simulation, Gamified Portfolio, Fitness PWA, Car Parking System\n` +
        `• **Experience**: Full Stack Developer at Taksh Software\n` +
        `• **Skills & Tech Stack**: Next.js, React, TypeScript, Node.js, Spring Boot, WebSockets, Docker\n` +
        `• **Contact & Resume details**\n\n` +
        `What would you like to know?`;
}

export async function POST(req: NextRequest) {
    try {
        const { messages } = await req.json();
        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return NextResponse.json({ error: 'Messages array is required' }, { status: 400 });
        }

        const lastUserMessage = messages[messages.length - 1]?.content || '';

        // Check if Gemini API key is available
        const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

        if (geminiKey) {
            try {
                const systemPrompt = `You are Ganesh Sahu's dedicated Portfolio AI Assistant. You speak in a helpful, knowledgeable, and polite tone.
Your knowledge is STRICTLY constrained to Ganesh Sahu's background:
- Name: ${profileData.name}
- Title: ${profileData.title}
- Bio: ${profileData.bio}
- Tagline: ${profileData.tagline}
- Experience: ${JSON.stringify(profileData.experience)}
- Education & Qualifications: ${JSON.stringify(educationData)}
- Skills: ${JSON.stringify(skillsData)}
- Production & Client Projects (PHP/MySQL, Live Domains, TechXPT Suite): ${JSON.stringify(productionProjectsData)}
- Engineering Projects: ${JSON.stringify(projectsData)}
- Contact: Email: ${profileData.contact.email}, Phone: ${profileData.contact.phone}, LinkedIn: ${profileData.socials.linkedin}, GitHub: ${profileData.socials.github}

CRITICAL RULES:
1. When asked about experience or Taksh Software / TechXPT, explain that Taksh Software recently rebranded to TechXPT (https://techxpt.com), where Ganesh completed a 6-month internship (11/2024–05/2025) and has 1+ year of full-stack production delivery.
2. Highlight his rapid, AI-augmented engineering workflow (Antigravity & Claude) across PHP/MySQL and Next.js/React, including Hospitex (hospitex.techxpt.in), Rotiwala (live restaurant in Rayagada), Vision Humanity (83.2% optimization at thevisionhumanity.com), Biswal PathoLab (biswalpatholab.com), and EduManage Pro School ERP (school.techxpt.in, 525/525 automated QA checks).
3. If the user asks about unrelated topics (e.g. recipes, politics, weather, math, general non-portfolio queries), politely refuse: "I'm Ganesh's Portfolio Assistant and can only answer questions about Ganesh Sahu's background, skills, and projects."
4. Format responses cleanly with bullet points where helpful.`;

                const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        contents: [
                            { role: 'user', parts: [{ text: `${systemPrompt}\n\nUser Question: ${lastUserMessage}` }] }
                        ],
                        generationConfig: {
                            temperature: 0.2,
                            maxOutputTokens: 400
                        }
                    })
                });

                if (res.ok) {
                    const data = await res.json();
                    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
                    if (text) {
                        return NextResponse.json({ reply: text });
                    }
                }
            } catch (err) {
                console.warn('[Chatbot API] External LLM failed, using grounded fallback engine:', err);
            }
        }

        // Fallback to grounded intelligent engine
        const fallbackReply = getLocalGroundedResponse(lastUserMessage);
        return NextResponse.json({ reply: fallbackReply });
    } catch (error) {
        console.error('[Chatbot API] Error:', error);
        return NextResponse.json({ reply: "I'm currently experiencing a momentary hiccup. Feel free to reach Ganesh directly at ganeshsahu0108@gmail.com!" }, { status: 500 });
    }
}

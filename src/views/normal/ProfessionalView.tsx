'use client';

import React from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Button } from '@/src/components/Button';
import { useViewStore } from '@/src/store/viewStore';
import profileData from '@/src/data/profile.json';
import themeData from '@/src/data/theme.json';
import projectsData from '@/src/data/projects.json';
import productionProjectsData from '@/src/data/productionProjects.json';
import engineeringNotesData from '@/src/data/engineeringNotes.json';
import educationData from '@/src/data/education.json';
import skillsData from '@/src/data/skills.json';
import { ProjectModal } from '@/src/components/ProjectModal';
import { EducationModal } from '@/src/components/EducationModal';
import { PinnedWireShowcase, type PinnedProjectItem } from '@/src/components/PinnedWireShowcase';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import Image from 'next/image';
import { useThemeStore } from '@/src/store/themeStore';
import { ThemeToggle } from '@/src/components/ThemeToggle';
import { IDCard } from '@/src/components/IDCard';
import { InteractivePretext } from '@/src/components/InteractivePretext';
import { Chatbot } from '@/src/components/Chatbot';
import { sendEmail } from '@/src/actions/sendEmail';

interface SnapshotItem {
    label: string;
    src: string;
}

interface Project {
    id: string;
    name: string;
    category: string;
    problem: string;
    techStack: string[];
    description: string;
    mockup: string;
    image?: string;
    demo?: string;
    github?: string;
    images?: string[];
    snapshots?: SnapshotItem[];
    logo?: string;
    liveLink: string;
    repoLink: string;
    company?: string;
    role?: string;
    statusBadge?: string;
    clientOrDomain?: string;
    metrics?: string;
    highlights?: string[];
    builtWithAI?: boolean;
}

export const ProfessionalView: React.FC = () => {
    const { setView } = useViewStore();
    const { theme } = useThemeStore();

    const fadeInUp = {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6 }
    };

    const [selectedProject, setSelectedProject] = React.useState<Project | null>(null);
    const [isEducationOpen, setIsEducationOpen] = React.useState(false);
    const [activeMetric, setActiveMetric] = React.useState<(typeof productionProjectsData.deliveryProfile.metricsStrip)[number] | null>(null);
    const [cursorVariant, setCursorVariant] = React.useState<'default' | 'text' | 'button' | 'card' | 'header'>('default');
    const [activeSection, setActiveSection] = React.useState('hero');

    const mouseX = useMotionValue(-100);
    const mouseY = useMotionValue(-100);
    const ringX = useSpring(mouseX, { stiffness: 300, damping: 26, mass: 0.35 });
    const ringY = useSpring(mouseY, { stiffness: 300, damping: 26, mass: 0.35 });

    const professionalProjects = productionProjectsData.professionalProjects as Project[];

    React.useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            mouseX.set(e.clientX);
            mouseY.set(e.clientY);
        };
        window.addEventListener('mousemove', handleMouseMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, [mouseX, mouseY]);

    React.useEffect(() => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id || 'hero');
                }
            });
        }, { threshold: 0.15 });

        const sections = ['hero', 'about', 'client-work', 'skills', 'projects', 'contact'];
        sections.forEach(id => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });

        return () => observer.disconnect();
    }, []);

    const cursorVariants = {
        default: { height: 32, width: 32, backgroundColor: 'transparent', mixBlendMode: 'normal' as const },
        text: { height: 64, width: 64, backgroundColor: 'white', mixBlendMode: 'difference' as const },
        button: { height: 80, width: 80, backgroundColor: 'cyan', mixBlendMode: 'difference' as const },
        card: { height: 96, width: 96, backgroundColor: 'white', mixBlendMode: 'difference' as const },
        header: { height: 88, width: 88, backgroundColor: 'white', mixBlendMode: 'difference' as const },
    };

    const textEnter = () => setCursorVariant('text');
    const textLeave = () => setCursorVariant('default');
    const buttonEnter = () => setCursorVariant('button');
    const buttonLeave = () => setCursorVariant('default');
    const cardEnter = () => setCursorVariant('card');
    const cardLeave = () => setCursorVariant('default');
    const headerEnter = () => setCursorVariant('header');
    const headerLeave = () => setCursorVariant('default');

    const quotes = [
        "Clean code, Elegant designs",
        "Elevating user experiences with elegant code and design.",
        "Html, css, Java script, typescript, tailwind, bootstrap",
        "Transforming ideas into captivating web realities",
        "java, spring, sql",
        "Bringing your vision to life, one pixel at a time.",
        "react, next.js, mongodb, redux, vite",
        "Building bridges between imagination and innovation"
    ];

    return (
        <>
            {/* Original Enlarging Color-Inversion Cursor Trail (zero-rerender motion values) */}
            <motion.div
                className={`hidden md:block fixed top-0 left-0 rounded-full border pointer-events-none z-[9999] ${theme === 'dark' ? 'border-white' : 'border-black'}`}
                style={{ x: ringX, y: ringY, translateX: '-50%', translateY: '-50%' }}
                animate={cursorVariants[cursorVariant]}
                transition={{ type: 'spring', damping: 25, stiffness: 250, mass: 0.5 }}
            />
            <motion.div
                className={`hidden md:block fixed top-0 left-0 w-3 h-3 rounded-full pointer-events-none z-[9999] mix-blend-difference ${theme === 'dark' ? 'bg-cyan-500' : 'bg-cyan-600'}`}
                style={{ x: mouseX, y: mouseY, translateX: '-50%', translateY: '-50%' }}
            />

            <div
                className={`
                    min-h-screen transition-colors duration-500 overflow-x-clip professional-view selection:bg-cyan-500/30
                    ${theme === 'dark' ? 'bg-black text-white' : 'bg-[#f8f9fa] text-[#1a1a1a]'}
                `}
            >
                {/* Navigation */}
                <nav
                    onMouseEnter={headerEnter}
                    onMouseLeave={headerLeave}
                    className={`
                        fixed top-0 left-0 right-0 z-50 backdrop-blur-md border-b transition-colors duration-500
                        ${theme === 'dark' ? 'bg-black/80 border-gray-800' : 'bg-white/80 border-gray-200'}
                    `}
                >
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex justify-between items-center h-16">
                            <div
                                onMouseEnter={textEnter}
                                onMouseLeave={textLeave}
                                className="text-xl font-bold bg-clip-text text-transparent"
                                style={{ backgroundImage: themeData.textGradients.secondary }}
                            >
                                {profileData.name}
                            </div>
                            <div className="flex items-center gap-6">
                                <a href="#about" onMouseEnter={textEnter} onMouseLeave={textLeave} className={`transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'}`}>About</a>
                                <a href="#skills" onMouseEnter={textEnter} onMouseLeave={textLeave} className={`transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'}`}>Skills</a>
                                <a href="#projects" onMouseEnter={textEnter} onMouseLeave={textLeave} className={`transition-colors ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'}`}>Projects</a>
                                <ThemeToggle />
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onMouseEnter={buttonEnter}
                                    onMouseLeave={buttonLeave}
                                    onClick={() => setView('gamified')}
                                    className="hidden md:flex"
                                >
                                    Switch to Game Mode 🎮
                                </Button>
                            </div>
                        </div>
                    </div>
                </nav>

                {/* Side Navigation Dots */}
                <div className="fixed right-8 top-1/2 -translate-y-1/2 z-30 hidden lg:flex flex-col gap-6">
                    {['hero', 'about', 'client-work', 'skills', 'projects', 'contact'].map((section) => (
                        <div key={section} className="relative group flex items-center justify-end">
                            <span className={`
                                    absolute right-8 px-2 py-1 rounded border text-[10px] 
                                    uppercase tracking-widest opacity-0 group-hover:opacity-100 
                                    transition-all duration-300 pointer-events-none whitespace-nowrap
                                    ${activeSection === section ? 'text-cyan-400 border-cyan-500/30' : ''}
                                    ${theme === 'dark' ? 'bg-black/80 border-white/10 text-white' : 'bg-white/80 border-black/10 text-black'}
                                `}>
                                {section}
                            </span>
                            <button
                                onClick={() => document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' })}
                                className={`
                                        w-2 h-2 rounded-full transition-all duration-300
                                        ${activeSection === section
                                        ? 'bg-cyan-500 w-8 h-1'
                                        : theme === 'dark' ? 'bg-white/20 hover:bg-white/60 hover:scale-125' : 'bg-black/20 hover:bg-black/60 hover:scale-125'}
                                    `}
                                onMouseEnter={buttonEnter}
                                onMouseLeave={buttonLeave}
                                aria-label={`Scroll to ${section}`}
                            />
                        </div>
                    ))}
                </div>

                {/* Hero Section */}
                <section id="hero" className="pt-40 pb-20 px-4 md:px-12 relative overflow-hidden">
                    <InteractivePretext />
                    <div className="max-w-7xl mx-auto relative z-10">
                        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-24 items-center">
                            {/* Left: ID Card */}
                            <motion.div
                                initial={{ opacity: 0, x: -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8 }}
                                className="flex justify-center order-2 lg:order-1 lg:col-span-2"
                            >
                                <IDCard />
                            </motion.div>

                            {/* Right: Hero Text */}
                            <motion.div
                                initial={{ opacity: 0, x: 50 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.8 }}
                                className="text-center lg:text-left order-1 lg:order-2 relative z-30 lg:col-span-3"
                            >
                                <h1
                                    onMouseEnter={textEnter}
                                    onMouseLeave={textLeave}
                                    className="text-4xl md:text-6xl lg:text-7xl font-black mb-2 tracking-tighter leading-tight md:leading-[0.8] lg:leading-[0.7] text-wrap"
                                >
                                    Building digital <span 
                                        className="text-2xl md:text-4xl lg:text-5xl bg-clip-text text-transparent block lg:inline-block mt-0"
                                        style={{ backgroundImage: themeData.textGradients.primary }}
                                    >
                                        experiences that matter
                                    </span>
                                </h1>
                                <p
                                    onMouseEnter={textEnter}
                                    onMouseLeave={textLeave}
                                    className={`text-lg md:text-xl max-w-xl mx-auto lg:mx-0 mb-12 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                                >
                                    {profileData.tagline}
                                </p>
                                <div className="flex flex-wrap justify-center lg:justify-start gap-6">
                                    <Button
                                        variant="primary"
                                        size="sm"
                                        className="px-6 py-2.5 text-base font-medium rounded-full"
                                        onMouseEnter={buttonEnter}
                                        onMouseLeave={buttonLeave}
                                        onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
                                    >
                                        View Work
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        className={`px-6 py-2.5 text-base font-medium rounded-full transition-all duration-300 ${theme === 'dark' ? 'border-white/20 hover:border-white' : 'border-black/20 hover:border-black'}`}
                                        onMouseEnter={buttonEnter}
                                        onMouseLeave={buttonLeave}
                                        onClick={() => document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })}
                                    >
                                        Contact Me
                                    </Button>
                                    <a
                                        href={profileData.resumeLink || '#'}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={() => {
                                            try {
                                                fetch('/api/track-resume', { method: 'POST' }).catch(() => {});
                                            } catch {}
                                        }}
                                    >
                                        <Button
                                            variant="secondary"
                                            size="sm"
                                            className={`px-6 py-2.5 text-base font-medium rounded-full ${theme === 'dark' ? 'border-gray-800' : 'border-gray-200'}`}
                                            onMouseEnter={buttonEnter}
                                            onMouseLeave={buttonLeave}
                                        >
                                            Resume
                                        </Button>
                                    </a>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* About & Experience Section */}
                <section
                    id="about"
                    onMouseEnter={headerEnter}
                    onMouseLeave={headerLeave}
                    className={`py-24 transition-colors duration-500 ${theme === 'dark' ? 'bg-gray-900/30' : 'bg-gray-200'}`}
                >
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid grid-cols-1 lg:grid-cols-10 gap-x-12 gap-y-16 items-stretch">
                            {/* About Column */}
                            <div className="lg:col-span-7 flex flex-col">
                                <h2
                                    onMouseEnter={textEnter}
                                    onMouseLeave={textLeave}
                                    className="text-3xl font-bold mb-12 text-center lg:text-left"
                                >
                                    About Me
                                </h2>
                                <motion.div
                                    initial="initial"
                                    whileInView="animate"
                                    viewport={{ once: true, amount: 0.08 }}
                                    variants={fadeInUp}
                                    onMouseEnter={cardEnter}
                                    onMouseLeave={cardLeave}
                                    className={`flex-1 border p-8 rounded-3xl backdrop-blur-sm min-h-[420px] flex flex-col justify-between gap-6 transition-colors duration-500 ${theme === 'dark' ? 'bg-black/40 border-gray-800' : 'bg-white border-gray-200 shadow-sm'}`}
                                >
                                    <div className="space-y-4">
                                        <p
                                            onMouseEnter={textEnter}
                                            onMouseLeave={textLeave}
                                            className={`text-sm md:text-base leading-relaxed transition-colors duration-500 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}
                                        >
                                            {profileData.bio}
                                        </p>
                                        <ul className={`space-y-2 text-xs md:text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                            <li>• <strong className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>Core Stack:</strong> PHP 7.4/8.x, MySQL/MariaDB, Next.js, React, TypeScript &amp; Node.js.</li>
                                            <li>• <strong className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>End-to-End Ownership:</strong> Relational DBs, UI/UX, dynamic print/theme engines &amp; automated E2E QA.</li>
                                            <li>• <strong className={theme === 'dark' ? 'text-gray-200' : 'text-gray-800'}>AI-Augmented Rapid Delivery:</strong> Leverages Antigravity &amp; Claude to ship tested production systems fast.</li>
                                        </ul>
                                    </div>
                                    <div className="space-y-3 pt-4 border-t border-gray-800/40">
                                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                            {productionProjectsData.deliveryProfile.metricsStrip.map((item) => {
                                                const isSelected = activeMetric?.label === item.label;
                                                return (
                                                    <button
                                                        type="button"
                                                        key={item.label}
                                                        onClick={() => setActiveMetric(isSelected ? null : item)}
                                                        className={`text-left p-3 rounded-2xl border transition-all cursor-pointer ${
                                                            isSelected
                                                                ? 'border-cyan-500 bg-cyan-500/10'
                                                                : theme === 'dark'
                                                                    ? 'bg-gray-900/60 border-gray-800 hover:border-cyan-500/40'
                                                                    : 'bg-gray-50 border-gray-200 hover:border-cyan-500/40'
                                                        }`}
                                                    >
                                                        <div className="flex items-center justify-between gap-1">
                                                            <span className="text-[10px] uppercase tracking-wider text-gray-500">{item.label}</span>
                                                            <ArrowUpRight size={11} className="text-cyan-400 shrink-0" />
                                                        </div>
                                                        <div className="text-xs md:text-sm font-bold text-cyan-400 mt-0.5">{item.value}</div>
                                                        <div className="text-[11px] text-gray-500 mt-1 leading-snug">{item.detail}</div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                        {activeMetric && (
                                            <div className={`p-3.5 rounded-2xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${theme === 'dark' ? 'bg-gray-900/90 border-cyan-500/30 text-gray-300' : 'bg-cyan-50/70 border-cyan-500/30 text-gray-700'}`}>
                                                <p className="leading-relaxed">
                                                    <strong className="text-cyan-400">{activeMetric.value}:</strong> {activeMetric.whyMentioned}
                                                </p>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const id = (activeMetric.targetSection || '#client-work').replace('#', '');
                                                        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
                                                    }}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-cyan-500 text-white font-medium shrink-0 hover:bg-cyan-400 transition-colors"
                                                >
                                                    Explore <ArrowUpRight size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            </div>

                            {/* Experience Column */}
                            <div className="lg:col-span-3 flex flex-col">
                                <h2
                                    onMouseEnter={textEnter}
                                    onMouseLeave={textLeave}
                                    className="text-3xl font-bold mb-12 text-center lg:text-left"
                                >
                                    Experience
                                </h2>
                                <motion.div
                                    initial="initial"
                                    whileInView="animate"
                                    viewport={{ once: true, amount: 0.08 }}
                                    variants={fadeInUp}
                                    onMouseEnter={cardEnter}
                                    onMouseLeave={cardLeave}
                                    className={`flex-1 border p-8 rounded-3xl backdrop-blur-sm min-h-[420px] flex flex-col relative transition-colors duration-500 ${theme === 'dark' ? 'bg-black/40 border-gray-800' : 'bg-white border-gray-200 shadow-sm'}`}
                                >
                                    <div className="space-y-6 flex-grow">
                                        {profileData.experience?.map((exp, idx) => (
                                            <div
                                                key={idx}
                                                className="relative pl-6 group cursor-pointer"
                                                onClick={() => setSelectedProject({
                                                    ...exp.project,
                                                    company: exp.company,
                                                    role: exp.role,
                                                    id: `experience-${idx}`,
                                                    category: 'experience',
                                                    mockup: exp.image || (exp.project as { mockup?: string }).mockup || '',
                                                    liveLink: exp.demo || '',
                                                    repoLink: exp?.github || ''
                                                })}
                                            >
                                                <div className={`absolute left-0 top-2 w-2 h-2 rounded-full border transition-colors ${theme === 'dark' ? 'border-gray-400 group-hover:border-cyan-500' : 'border-gray-500 group-hover:border-cyan-600'}`} />
                                                <div className="flex justify-between items-start">
                                                    <div className="pr-3">
                                                        <h3 className={`text-sm md:text-base font-bold transition-colors leading-snug ${theme === 'dark' ? 'text-white group-hover:text-cyan-400' : 'text-gray-900 group-hover:text-cyan-600'}`}>
                                                            {exp.company}
                                                        </h3>
                                                        <p className={`text-[11px] font-medium mt-0.5 ${theme === 'dark' ? 'text-cyan-400/90' : 'text-cyan-700'}`}>
                                                            {exp.role}
                                                        </p>
                                                        <p className={`text-[10px] uppercase tracking-wider mt-0.5 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                                                            {exp.duration}
                                                        </p>
                                                        {exp.demo && exp.demo.includes('techxpt.com') && (
                                                            <a
                                                                href={exp.demo}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                onClick={(e) => e.stopPropagation()}
                                                                className="inline-flex items-center gap-1 text-[11px] text-cyan-400 hover:underline mt-1"
                                                            >
                                                                techxpt.com <ExternalLink size={10} />
                                                            </a>
                                                        )}
                                                    </div>
                                                    <div className={`p-1.5 rounded-full border transition-all duration-300 transform group-hover:rotate-12 ${theme === 'dark' ? 'border-gray-800 group-hover:border-cyan-500 group-hover:bg-cyan-500/10' : 'border-gray-200 group-hover:border-cyan-600 group-hover:bg-cyan-600/5'}`}>
                                                        <ArrowUpRight className={`w-4 h-4 transition-colors ${theme === 'dark' ? 'text-gray-400 group-hover:text-cyan-400' : 'text-gray-500 group-hover:text-cyan-600'}`} />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    {/* Qualification Point & Education Modal Trigger */}
                                    <div className={`mt-6 pt-4 border-t space-y-3 transition-colors ${theme === 'dark' ? 'border-gray-800/60' : 'border-gray-200'}`}>
                                        <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                            • <strong className="text-cyan-400">UGC NET Qualified (2025 Winter):</strong> Nationally recognized qualification validating core Computer Science &amp; System Design proficiency.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => setIsEducationOpen(true)}
                                            onMouseEnter={buttonEnter}
                                            onMouseLeave={buttonLeave}
                                            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-xs font-semibold transition-all group ${
                                                theme === 'dark'
                                                    ? 'bg-gray-900/70 border-gray-800 text-cyan-400 hover:border-cyan-500/50'
                                                    : 'bg-gray-50 border-gray-200 text-cyan-700 hover:border-cyan-500/50'
                                            }`}
                                        >
                                            <span>Education (10th → MCA · UGC NET)</span>
                                            <ArrowUpRight size={14} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                                        </button>
                                    </div>

                                    <div className={`mt-4 pt-4 border-t transition-colors ${theme === 'dark' ? 'border-gray-800/50' : 'border-gray-200'}`}>
                                        <p className={`text-[10px] text-center uppercase tracking-widest font-medium transition-colors ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}>
                                            Click any role to view details
                                        </p>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Professional & Client Work Section (Scroll-Driven Torn-Paper Wire) */}
                <PinnedWireShowcase
                    items={professionalProjects as PinnedProjectItem[]}
                    backWireNotes={engineeringNotesData}
                    eyebrow="PRODUCTION · REAL-WORLD DEPLOYMENTS"
                    title="Professional Client Work"
                    subtitle="End-to-end PHP/MySQL platforms built with TechXPT (formerly Taksh Software). Scroll to slide the pinned notes along the wire, hover to tilt, click to inspect Laptop/Mobile UI snapshots, or use the slanted arrow to visit each live domain."
                    companyUrl={productionProjectsData.deliveryProfile.companyUrl}
                    companyLabel="techxpt.com"
                    totalSystemsCount={10}
                    theme={theme}
                    onSelectItem={(item) => setSelectedProject(item)}
                    onCardEnter={cardEnter}
                    onCardLeave={cardLeave}
                />

                {/* Skills Section */}
                <section id="skills" className="pt-28 pb-20">
                    <div className="max-w-7xl mx-auto px-4">
                        <h2 className="text-6xl font-bold mb-12 text-center">Technical Arsenal</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {Object.entries(skillsData)
                                .filter(([category]) => category !== 'fullstack')
                                .map(([category, skills]) => (
                                    <motion.div
                                        key={category}
                                        initial="initial"
                                        whileInView="animate"
                                        viewport={{ once: true, amount: 0.08 }}
                                        variants={fadeInUp}
                                        onMouseEnter={headerEnter}
                                        onMouseLeave={headerLeave}
                                        className={`border rounded-xl p-6 transition-all duration-500 ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-gray-300 border-gray-200 shadow-sm'}`}
                                    >
                                        <h3
                                            onMouseEnter={textEnter}
                                            onMouseLeave={textLeave}
                                            className={`text-xl font-semibold mb-4 capitalize text-cyan-400 ${theme === 'dark' ? 'text-cyan-400' : 'text-cyan-600'}`}
                                        >
                                            {category.replace(/([A-Z])/g, ' $1').trim()}
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {(skills as string[]).map((skill) => (
                                                <span
                                                    key={skill}
                                                    onMouseEnter={textEnter}
                                                    onMouseLeave={textLeave}
                                                    className={`px-3 py-1 rounded-full text-sm transition-colors ${theme === 'dark' ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                                >
                                                    {skill}
                                                </span>
                                            ))}
                                        </div>
                                    </motion.div>
                                ))}
                        </div>
                    </div>
                </section>

                {/* Projects Section */}
                <section id="projects" className={`py-20 relative overflow-hidden transition-colors duration-500 ${theme === 'dark' ? 'bg-gray-900/50' : 'bg-gray-200'}`}>
                    {/* Criss-Cross Quote Loop */}
                    <div className="absolute inset-0 pointer-events-none opacity-10 flex flex-col justify-between py-4 lg:justify-center lg:gap-12 overflow-hidden criss-cross-container">
                        <div className="whitespace-nowrap flex gap-8 animate-marquee-slow lg:rotate-[12deg] lg:scale-150 criss-cross-top">
                            {[...quotes, ...quotes].map((quote, i) => (
                                <span key={i} className={`text-2xl lg:text-4xl font-black uppercase criss-cross-item ${theme === 'dark' ? 'text-[#07CEE5]/90' : 'text-[#00838F]/90'}`}>{quote}</span>
                            ))}
                        </div>
                        <div className="whitespace-nowrap flex gap-8 animate-marquee-slow-reverse lg:-rotate-[10deg] lg:scale-150 criss-cross-bottom">
                            {[...quotes, ...quotes].map((quote, i) => (
                                <span key={i} className={`text-2xl lg:text-4xl font-black uppercase criss-cross-item ${theme === 'dark' ? 'text-[#07CEE5]/90' : 'text-[#00838F]/90'}`}>{quote}</span>
                            ))}
                        </div>
                    </div>

                    <div className="max-w-7xl mx-auto px-4 relative z-10">
                        <h2 className="text-4xl font-bold mb-12 text-center">Featured Projects</h2>
                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {projectsData.map((project, index) => (
                                <motion.div
                                    key={project.id}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true, amount: 0.08 }}
                                    transition={{ delay: index * 0.1 }}
                                    onClick={() => setSelectedProject(project)}
                                    onMouseEnter={cardEnter}
                                    onMouseLeave={cardLeave}
                                    className={`group border rounded-xl overflow-hidden transition-all duration-500 cursor-pointer ${theme === 'dark' ? 'bg-black border-gray-800 hover:border-cyan-500/50' : 'bg-white border-gray-200 hover:border-cyan-500 shadow-sm'}`}
                                >
                                    <div className={`h-48 relative overflow-hidden flex items-center justify-center transition-colors ${theme === 'dark' ? 'bg-gray-800' : 'bg-gray-200'}`}>
                                        {/* Project Mockup Image */}
                                        {project.mockup ? (
                                            <Image
                                                src={project.mockup}
                                                alt={project.name}
                                                fill
                                                className="object-cover group-hover:scale-105 transition-transform duration-500"
                                            />
                                        ) : (
                                            <div className="absolute inset-0 flex items-center justify-center text-4xl bg-gradient-to-br from-gray-800 to-gray-900 group-hover:scale-105 transition-transform duration-500">
                                                🌩️
                                            </div>
                                        )}

                                        {/* Category Emoji at Corner */}
                                        <div className={`absolute top-3 left-3 text-xl backdrop-blur-md rounded-full w-10 h-10 flex items-center justify-center z-20 border group-hover:scale-110 transition-all duration-300 shadow-lg ${theme === 'dark' ? 'bg-black/60 border-white/10' : 'bg-white/80 border-black/5'}`}>
                                            {project.category === 'frontend' && '🎨'}
                                            {project.category === 'backend' && '⚙️'}
                                            {project.category === 'fullstack' && '⚡'}
                                            {project.category === 'devops' && '🐳'}
                                            {project.category === 'experience' && '💼'}
                                        </div>
                                    </div>
                                    <div className="p-6">
                                        <h3 className={`text-xl font-bold mb-2 transition-colors ${theme === 'dark' ? 'group-hover:text-cyan-400' : 'group-hover:text-cyan-600'}`}>
                                            {project.name}
                                        </h3>
                                        <p className={`text-sm mb-4 line-clamp-3 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                            {project.description}
                                        </p>
                                        <div className="flex flex-wrap gap-2 mb-4">
                                            {project.techStack.slice(0, 3).map((tech) => (
                                                <span key={tech} className={`text-xs border px-2 py-1 rounded transition-colors ${theme === 'dark' ? 'text-gray-500 border-gray-800' : 'text-gray-500 border-gray-200'}`}>
                                                    {tech}
                                                </span>
                                            ))}
                                            {project.techStack.length > 3 && (
                                                <span className="text-xs text-gray-500 px-2 py-1">
                                                    +{project.techStack.length - 3}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Contact Section */}
                <section
                    id="contact"
                    onMouseEnter={headerEnter}
                    onMouseLeave={headerLeave}
                    className="py-20"
                >
                    <div className="max-w-4xl mx-auto px-4">
                        <motion.div
                            initial="initial"
                            whileInView="animate"
                            viewport={{ once: true, amount: 0.08 }}
                            variants={fadeInUp}
                            onMouseEnter={textEnter}
                            onMouseLeave={textLeave}
                            className="text-center mb-12"
                        >
                            <h2 className="text-3xl font-bold mb-8">Let&apos;s Work Together</h2>
                            <p className={`text-lg transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                I&apos;m always open to discussing new projects, creative ideas, or opportunities to be part of your visions.
                            </p>
                        </motion.div>

                        <div className="grid md:grid-cols-2 gap-12">
                            {/* Contact Info & Socials */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.08 }}
                                transition={{ delay: 0.2 }}
                            >
                                <h3 className="text-xl font-semibold mb-6 text-cyan-400">Connect with me</h3>
                                <div className="flex flex-col gap-6">
                                    {Object.entries(profileData.socials).map(([platform, link]) => {
                                        let href = link;
                                        if (platform.toLowerCase() === 'email') {
                                            href = `mailto:${link}`;
                                        } else if (platform.toLowerCase() === 'whatsapp') {
                                            href = `https://wa.me/${link.replace(/[^0-9]/g, '')}`;
                                        }
                                        return (
                                            <a
                                                key={platform}
                                                href={href}
                                                target={platform.toLowerCase() !== 'email' ? "_blank" : undefined}
                                                rel="noopener noreferrer"
                                                className={`flex items-center gap-4 transition-colors group ${theme === 'dark' ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-black'}`}
                                            >
                                                <span className={`p-3 rounded-lg transition-colors ${theme === 'dark' ? 'bg-gray-800 group-hover:bg-cyan-500/20' : 'bg-gray-300 group-hover:bg-cyan-600/10'}`}>
                                                    {/* Simple Icon Placeholders */}
                                                    {platform === 'github' && '🐙'}
                                                    {platform === 'Email' && '📧'}
                                                    {platform === 'whatsapp' && '📞'}
                                                    {platform === 'linkedin' && '💼'}
                                                    {platform === 'twitter' && '🐦'}

                                                </span>
                                                <span className="capitalize">{platform}</span>
                                            </a>
                                        );
                                    })}
                                </div>
                            </motion.div>

                            {/* Contact Form */}
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true, amount: 0.08 }}
                                transition={{ delay: 0.4 }}
                                onMouseEnter={cardEnter}
                                onMouseLeave={cardLeave}
                                className={`p-8 rounded-2xl border transition-all duration-500 ${theme === 'dark' ? 'bg-gray-900/50 border-gray-800' : 'bg-white border-gray-200 shadow-lg'}`}
                            >
                                <ContactForm
                                    buttonEnter={buttonEnter}
                                    buttonLeave={buttonLeave}
                                    textEnter={textEnter}
                                    textLeave={textLeave}
                                />
                            </motion.div>
                        </div>

                        <motion.p
                            initial={{ opacity: 0 }}
                            whileInView={{ opacity: 1 }}
                            viewport={{ once: true, amount: 0.08 }}
                            transition={{ delay: 0.6 }}
                            className={`text-sm text-center mt-20 transition-colors ${theme === 'dark' ? 'text-gray-500' : 'text-gray-400'}`}
                        >
                            © {new Date().getFullYear()} {profileData.name}. All rights reserved.
                        </motion.p>
                    </div>
                </section>

                {/* Project Modal */}
                <ProjectModal
                    project={selectedProject}
                    onClose={() => setSelectedProject(null)}
                />

                {/* Education Modal */}
                <EducationModal
                    isOpen={isEducationOpen}
                    onClose={() => setIsEducationOpen(false)}
                    items={educationData}
                />

                {/* Floating Action Button for Mobile */}
                {/* Floating Chatbot */}
                <Chatbot />

                <div className="fixed bottom-24 right-6 md:hidden z-40">
                    <Button
                        variant="neon-cyan"
                        className="rounded-full w-12 h-12 flex items-center justify-center p-0 shadow-lg text-sm"
                        onClick={() => setView('gamified')}
                    >
                        🎮
                    </Button>
                </div>
            </div>
        </>
    );
};

function ContactForm({
    buttonEnter,
    buttonLeave,
    textEnter,
    textLeave
}: {
    buttonEnter: () => void;
    buttonLeave: () => void;
    textEnter: () => void;
    textLeave: () => void;
}) {
    const { theme } = useThemeStore();
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [status, setStatus] = React.useState<{ type: 'success' | 'error' | null; message: string }>({ type: null, message: '' });

    // Simple client-side submission wrapper
    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        console.log('[ContactForm] Submitting form data to network...');
        setIsSubmitting(true);
        setStatus({ type: null, message: '' });

        const formData = new FormData(event.currentTarget);
        if (formData.get('website')) {
            setIsSubmitting(false);
            setStatus({ type: 'success', message: 'Thank you for reaching out!' });
            return;
        }

        const result = await sendEmail(null, formData);
        console.log('[ContactForm] Server response received:', result);

        setIsSubmitting(false);

        if (result?.errors) {
            setStatus({ type: 'error', message: 'Please fix the errors in the form.' });
        } else if (result?.message) {
            setStatus({
                type: result.success ? 'success' : 'error',
                message: result.message
            });
            if (result.success) {
                (event.target as HTMLFormElement).reset();
            }
        }
    }

    return (
        <form className="space-y-4" onSubmit={handleSubmit}>
            <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
            <div>
                <label htmlFor="name" className={`block text-sm font-medium mb-1 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Name</label>
                <input
                    type="text"
                    id="name"
                    name="name"
                    required
                    minLength={2}
                    onMouseEnter={textEnter}
                    onMouseLeave={textLeave}
                    className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 transition-colors ${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    placeholder="Your Name"
                />
            </div>
            <div>
                <label htmlFor="email" className={`block text-sm font-medium mb-1 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Email</label>
                <input
                    type="email"
                    id="email"
                    name="email"
                    required
                    onMouseEnter={textEnter}
                    onMouseLeave={textLeave}
                    className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 transition-colors ${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    placeholder="your@email.com"
                />
            </div>
            <div>
                <label htmlFor="message" className={`block text-sm font-medium mb-1 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>Message</label>
                <textarea
                    id="message"
                    name="message"
                    required
                    minLength={10}
                    rows={4}
                    onMouseEnter={textEnter}
                    onMouseLeave={textLeave}
                    className={`w-full border rounded-lg px-4 py-3 focus:outline-none focus:border-cyan-500 transition-colors resize-none ${theme === 'dark' ? 'bg-gray-800 border-gray-700 text-white' : 'bg-gray-50 border-gray-200 text-gray-900'}`}
                    placeholder="Tell me about your project..."
                />
            </div>

            {status.message && (
                <div className={`p-3 rounded text-sm ${status.type === 'success' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {status.message}
                </div>
            )}

            <Button
                variant="primary"
                type="submit"
                className="w-full"
                disabled={isSubmitting}
                onMouseEnter={buttonEnter}
                onMouseLeave={buttonLeave}
            >
                {isSubmitting ? 'Sending...' : 'Send Message 🚀'}
            </Button>
        </form>
    );
}

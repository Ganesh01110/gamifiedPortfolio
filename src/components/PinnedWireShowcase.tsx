'use client';

import React, { useRef, useEffect } from 'react';
import {
    motion,
    useScroll,
    useTransform,
    useMotionValueEvent,
    useReducedMotion,
} from 'framer-motion';
import { ArrowUpRight, Monitor, Layers, X } from 'lucide-react';
import { BackWireNotes, type EngineeringNoteItem } from './BackWireNotes';

export interface GroupedSystemItem {
    id: string;
    name: string;
    badge: string;
    logo?: string;
    domain: string;
    problemSolved: string;
    highlights: string[];
}

export interface PinnedProjectItem {
    id: string;
    name: string;
    category: string;
    statusBadge?: string;
    clientOrDomain?: string;
    logo?: string;
    paperTone?: string;
    paperVariant?: 'landscape' | 'wide' | 'tall';
    metrics?: string;
    problem: string;
    techStack: string[];
    description: string;
    highlights?: string[];
    groupedSystems?: GroupedSystemItem[];
    snapshots?: { label: string; src: string }[];
    mockup: string;
    images?: string[];
    liveLink: string;
    repoLink: string;
    builtWithAI?: boolean;
}

interface PinnedWireShowcaseProps {
    items: PinnedProjectItem[];
    backWireNotes?: EngineeringNoteItem[];
    eyebrow?: string;
    title: string;
    subtitle: string;
    companyUrl?: string;
    companyLabel?: string;
    totalSystemsCount?: number;
    theme?: 'dark' | 'light';
    onSelectItem: (item: PinnedProjectItem) => void;
    onCardEnter?: () => void;
    onCardLeave?: () => void;
}

const REST_ANGLES = [-1.4, 1.1, -0.8, 1.4, -1.2, 0.9];

const PAPER_ASSETS: Record<'landscape' | 'wide' | 'tall', string> = {
    landscape: '/projects/realworld-projects/papers/torn-paper-landscape.webp',
    wide: '/projects/realworld-projects/papers/torn-paper-wide.webp',
    tall: '/projects/realworld-projects/papers/torn-paper-tall.webp',
};

export const PinnedWireShowcase: React.FC<PinnedWireShowcaseProps> = ({
    items,
    backWireNotes = [],
    eyebrow = 'PRODUCTION · REAL-WORLD DEPLOYMENTS',
    title,
    subtitle,
    companyUrl,
    companyLabel = 'techxpt.com',
    totalSystemsCount = 10,
    theme = 'dark',
    onSelectItem,
    onCardEnter,
    onCardLeave,
}) => {
    const sectionRef = useRef<HTMLDivElement>(null);
    const viewportRef = useRef<HTMLDivElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const counterTextRef = useRef<HTMLSpanElement>(null);
    const counterBarRef = useRef<HTMLDivElement>(null);
    const activeIndexRef = useRef(0);
    const shouldReduceMotion = useReducedMotion();
    const [maxTranslate, setMaxTranslate] = React.useState(1400);
    const [selectedNote, setSelectedNote] = React.useState<EngineeringNoteItem | null>(null);

    // Measure actual track width vs viewport width so cards never clip or stop short
    useEffect(() => {
        const updateBounds = () => {
            if (!viewportRef.current || !trackRef.current) return;
            const vw = viewportRef.current.clientWidth;
            const tw = trackRef.current.scrollWidth;
            const extraRightPad = 80; // keeps clear of side navigation dots & chatbot
            setMaxTranslate(Math.max(0, tw - vw + extraRightPad));
        };

        updateBounds();
        const ro = new ResizeObserver(updateBounds);
        if (viewportRef.current) ro.observe(viewportRef.current);
        if (trackRef.current) ro.observe(trackRef.current);
        window.addEventListener('resize', updateBounds);
        return () => {
            ro.disconnect();
            window.removeEventListener('resize', updateBounds);
        };
    }, [items.length]);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start start', 'end end'],
    });

    // Direct 1:1 scroll-to-horizontal transform (zero spring lag, zero React re-renders)
    const xPx = useTransform(scrollYProgress, [0, 1], [32, -maxTranslate]);

    useMotionValueEvent(scrollYProgress, 'change', (latest) => {
        if (items.length === 0) return;
        const clamped = Math.max(0, Math.min(0.999, latest));
        const nextIdx = Math.floor(clamped * items.length);
        if (nextIdx !== activeIndexRef.current) {
            activeIndexRef.current = nextIdx;
            if (counterTextRef.current) {
                counterTextRef.current.textContent = `${String(nextIdx + 1).padStart(2, '0')} / ${String(items.length).padStart(2, '0')}`;
            }
            if (counterBarRef.current) {
                const pct = items.length > 1 ? ((nextIdx + 1) / items.length) * 100 : 100;
                counterBarRef.current.style.width = `${pct}%`;
            }
        }
    });

    const formattedTotal = String(items.length).padStart(2, '0');
    const initialProgress = items.length > 1 ? (1 / items.length) * 100 : 100;

    return (
        <section
            id="client-work"
            ref={sectionRef}
            className={`relative pb-10 border-b transition-colors duration-500 ${
                theme === 'dark'
                    ? 'bg-gradient-to-b from-[#070b18] via-[#0d1530] to-[#070b18] border-cyan-500/20 text-white'
                    : 'bg-gradient-to-b from-[#eef2f9] via-[#e2e8f4] to-[#eef2f9] border-slate-300 text-slate-900'
            }`}
        >
            {/* Desktop Sticky Scroll Stage */}
            <div className="hidden md:block h-[165vh] relative">
                <div className="sticky top-0 h-screen flex flex-col justify-between pt-20 pb-12 overflow-x-clip">
                    {/* Subtle Ambient Star/Dot Texture */}
                    <div
                        className="absolute inset-0 pointer-events-none opacity-30"
                        style={{
                            backgroundImage:
                                theme === 'dark'
                                    ? 'radial-gradient(rgba(255,255,255,0.22) 1px, transparent 1px)'
                                    : 'radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)',
                            backgroundSize: '36px 36px',
                        }}
                    />

                    {/* Section Header */}
                    <div className="max-w-7xl w-full mx-auto px-6 lg:px-8 pr-16 relative z-10">
                        <div className="flex items-end justify-between gap-6">
                            <div>
                                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400 mb-1.5">
                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                                    {eyebrow}
                                </div>
                                <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">
                                    {title}
                                </h2>
                                <p className={`text-xs lg:text-sm mt-1.5 max-w-2xl ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                                    {subtitle}
                                </p>
                            </div>
                            {companyUrl && (
                                <a
                                    href={companyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1.5 text-sm font-medium text-cyan-400 hover:underline shrink-0"
                                >
                                    {companyLabel} <ArrowUpRight size={15} />
                                </a>
                            )}
                        </div>
                    </div>

                    {/* Horizontal Wire & Sliding Torn-Paper Track */}
                    <div
                        ref={viewportRef}
                        className="relative w-full flex-1 flex items-center overflow-x-clip py-6"
                    >
                        {/* Back Decorative Wire & Opposite-Scrolling Mini Notes (3D upper depth plane) */}
                        <div
                            className={`absolute left-0 right-0 top-[7%] h-px pointer-events-none ${
                                theme === 'dark' ? 'bg-white/20' : 'bg-slate-400/40'
                            }`}
                        />
                        <BackWireNotes
                            notes={backWireNotes}
                            scrollYProgress={scrollYProgress}
                            shouldReduceMotion={Boolean(shouldReduceMotion)}
                            onSelectNote={(note) => setSelectedNote(note)}
                            onCardEnter={onCardEnter}
                            onCardLeave={onCardLeave}
                        />
                        {/* Main Foreground Wire (lower foreground depth plane) */}
                        <div
                            className={`absolute left-0 right-0 top-[34%] h-[1.5px] pointer-events-none ${
                                theme === 'dark'
                                    ? 'bg-gradient-to-r from-white/10 via-white/45 to-white/10'
                                    : 'bg-gradient-to-r from-slate-400/20 via-slate-600/50 to-slate-400/20'
                            }`}
                        />

                        <motion.div
                            ref={trackRef}
                            style={{ x: shouldReduceMotion ? 0 : xPx, willChange: 'transform' }}
                            className="flex items-start gap-8 lg:gap-10 px-8 lg:px-16 mt-24 relative z-10"
                        >
                            {items.map((item, idx) => (
                                <TornPaperCard
                                    key={item.id}
                                    item={item}
                                    index={idx}
                                    shouldReduceMotion={Boolean(shouldReduceMotion)}
                                    onSelect={() => onSelectItem(item)}
                                    onMouseEnter={onCardEnter}
                                    onMouseLeave={onCardLeave}
                                />
                            ))}
                        </motion.div>
                    </div>

                    {/* Bottom-Left Milestone Counter (clear of floating Chatbot & separated from Skills below) */}
                    <div className="max-w-7xl w-full mx-auto px-6 lg:px-8 pr-24 pt-4 border-t border-white/10 relative z-10 flex items-center justify-between">
                        <div className="flex items-center gap-4 text-xs font-mono">
                            <span ref={counterTextRef} className="font-bold tracking-wider">
                                01 / {formattedTotal}
                            </span>
                            <div className={`w-28 h-[2px] rounded-full overflow-hidden ${theme === 'dark' ? 'bg-white/15' : 'bg-slate-900/15'}`}>
                                <div
                                    ref={counterBarRef}
                                    className="h-full bg-cyan-400 transition-all duration-300"
                                    style={{ width: `${initialProgress}%` }}
                                />
                            </div>
                            <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>
                                client milestones · {totalSystemsCount} systems in all
                            </span>
                        </div>
                        <span className={`text-[11px] uppercase tracking-widest hidden lg:inline ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
                            Scroll to slide · Hover to tilt · Click to inspect
                        </span>
                    </div>
                </div>
            </div>

            {/* Mobile Horizontal Swipeable Wire */}
            <div className="md:hidden py-16 px-4 relative overflow-x-clip">
                <div className="mb-8">
                    <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-cyan-400 mb-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                        {eyebrow}
                    </div>
                    <h2 className="text-3xl font-bold">{title}</h2>
                    <p className={`text-sm mt-2 ${theme === 'dark' ? 'text-slate-300' : 'text-slate-600'}`}>
                        {subtitle}
                    </p>
                </div>

                {/* Mobile Back-Wire Tiny Paper Notes */}
                <BackWireNotes
                    notes={backWireNotes}
                    scrollYProgress={scrollYProgress}
                    variant="mobile"
                    shouldReduceMotion={Boolean(shouldReduceMotion)}
                    onSelectNote={(note) => setSelectedNote(note)}
                />

                <div className="relative">
                    <div className={`absolute left-0 right-0 top-3 h-[1.5px] ${theme === 'dark' ? 'bg-white/30' : 'bg-slate-500/40'}`} />
                    <div className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-6 pt-2 px-1">
                        {items.map((item, idx) => (
                            <div key={item.id} className="snap-center shrink-0">
                                <TornPaperCard
                                    item={item}
                                    index={idx}
                                    shouldReduceMotion={Boolean(shouldReduceMotion)}
                                    onSelect={() => onSelectItem(item)}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                <div className="flex items-center gap-3 text-xs font-mono mt-2">
                    <span className="font-bold">01–{formattedTotal}</span>
                    <span className={theme === 'dark' ? 'text-slate-400' : 'text-slate-600'}>
                        Swipe cards · {totalSystemsCount} systems in all
                    </span>
                </div>
            </div>

            {/* Tiny Back-Wire Note Detail Popup */}
            {selectedNote && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    <div
                        onClick={() => setSelectedNote(null)}
                        className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                    />
                    <div
                        className={`relative w-full max-w-md rounded-2xl border p-6 shadow-2xl ${
                            theme === 'dark'
                                ? 'bg-gray-900 border-gray-800 text-white'
                                : 'bg-white border-gray-200 text-gray-900'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedNote(null)}
                            aria-label="Close note details"
                            className={`absolute top-4 right-4 p-1.5 rounded-full transition-colors ${
                                theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-gray-300' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                        >
                            <X size={16} />
                        </button>
                        <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-cyan-400 mb-2">
                            {selectedNote.tag}
                        </span>
                        <h3 className="text-lg font-bold leading-snug mb-3 pr-6">
                            {selectedNote.sentence}
                        </h3>
                        {selectedNote.detail && (
                            <p className={`text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                {selectedNote.detail}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
};

interface TornPaperCardProps {
    item: PinnedProjectItem;
    index: number;
    shouldReduceMotion: boolean;
    onSelect: () => void;
    onMouseEnter?: () => void;
    onMouseLeave?: () => void;
}

const TornPaperCard: React.FC<TornPaperCardProps> = ({
    item,
    index,
    shouldReduceMotion,
    onSelect,
    onMouseEnter,
    onMouseLeave,
}) => {
    const isPeriwinkle = item.paperTone === 'periwinkle';
    const variant = item.paperVariant || 'landscape';
    const paperSrc = PAPER_ASSETS[variant];
    const restAngle = REST_ANGLES[index % REST_ANGLES.length];
    const hoverAngle = restAngle + (index % 2 === 0 ? 3.2 : -3.2);

    const sizeClasses =
        variant === 'tall'
            ? 'w-[320px] sm:w-[370px] lg:w-[400px] min-h-[380px]'
            : variant === 'wide'
                ? 'w-[320px] sm:w-[370px] lg:w-[410px] min-h-[250px]'
                : 'w-[310px] sm:w-[360px] lg:w-[390px] min-h-[300px]';

    return (
        <motion.article
            onClick={onSelect}
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            initial={shouldReduceMotion ? false : { rotate: restAngle }}
            whileHover={
                shouldReduceMotion
                    ? undefined
                    : {
                          rotate: hoverAngle,
                          y: -6,
                          scale: 1.025,
                          transition: {
                              type: 'spring',
                              stiffness: 260,
                              damping: 10,
                          },
                      }
            }
            style={{ transformOrigin: '50% 6px' }}
            className={`${sizeClasses} shrink-0 relative select-none flex flex-col justify-between`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect();
                }
            }}
        >
            {/* Push Pin Anchored to the Wire */}
            <div
                aria-hidden="true"
                className="absolute top-1 left-1/2 -translate-x-1/2 z-30 w-3.5 h-3.5 rounded-full bg-gradient-to-br from-slate-700 via-black to-slate-900 border border-white/60 shadow-md"
            />

            {/* Real Torn-Paper WebP Background (tint applied directly to image alpha, zero rectangular overhang) */}
            <img
                src={paperSrc}
                alt=""
                aria-hidden="true"
                className={`absolute inset-0 w-full h-full object-fill pointer-events-none select-none z-0 ${
                    isPeriwinkle ? 'hue-rotate-[195deg] saturate-150 brightness-95' : ''
                }`}
            />

            {/* Crisp Paper Content Layer */}
            <div className="relative z-10 text-slate-900 px-8 py-7 flex-1 flex flex-col justify-between gap-3">
                <div>
                    {/* Header: Logo + Status + Slanted External Arrow */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-10 h-10 rounded-lg bg-white border border-slate-300/80 flex items-center justify-center p-1 shrink-0 shadow-sm">
                                {item.logo ? (
                                    <img
                                        src={item.logo}
                                        alt={`${item.name} logo`}
                                        loading="lazy"
                                        className="w-full h-full object-contain"
                                    />
                                ) : (
                                    <span className="font-bold text-slate-800">{item.name.charAt(0)}</span>
                                )}
                            </div>
                            <div className="min-w-0">
                                <span className="inline-block text-[10px] font-bold uppercase tracking-wider text-cyan-700">
                                    {item.statusBadge || 'Production'}
                                </span>
                                <p className="text-[11px] font-mono text-slate-500 truncate">
                                    {item.clientOrDomain}
                                </p>
                            </div>
                        </div>

                        {item.liveLink && (
                            <a
                                href={item.liveLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={(e) => e.stopPropagation()}
                                title={`Visit ${item.liveLink}`}
                                aria-label={`Visit ${item.name} live site`}
                                className="p-2 rounded-full bg-slate-900 text-white hover:bg-cyan-600 transition-colors shrink-0 shadow-sm"
                            >
                                <ArrowUpRight size={14} />
                            </a>
                        )}
                    </div>

                    {/* Title & Problem Summary (no line-clamp hiding details) */}
                    <h3 className="text-lg font-extrabold text-slate-900 leading-snug mb-1.5">
                        {item.name}
                    </h3>
                    <p className="text-xs text-slate-700 leading-relaxed mb-3">
                        {item.problem}
                    </p>

                    {/* Grouped Systems OR Key Highlight */}
                    {item.groupedSystems && item.groupedSystems.length > 0 ? (
                        <div className="space-y-1.5">
                            {item.groupedSystems.map((sub) => (
                                <div
                                    key={sub.id}
                                    className="flex items-center justify-between gap-2 bg-white/85 border border-slate-300/70 rounded-md px-2.5 py-1 text-[11px]"
                                >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                        {sub.logo && (
                                            <img
                                                src={sub.logo}
                                                alt={sub.name}
                                                loading="lazy"
                                                className="w-4 h-4 object-contain shrink-0"
                                            />
                                        )}
                                        <span className="font-semibold text-slate-800 truncate">{sub.name}</span>
                                    </div>
                                    <a
                                        href={sub.domain}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        onClick={(e) => e.stopPropagation()}
                                        className="inline-flex items-center gap-0.5 text-[10px] font-mono text-cyan-700 hover:underline shrink-0"
                                    >
                                        Live <ArrowUpRight size={10} />
                                    </a>
                                </div>
                            ))}
                        </div>
                    ) : (
                        item.highlights &&
                        item.highlights.length > 0 && (
                            <div className="bg-white/80 border border-slate-300/70 rounded-lg px-3 py-2 text-[11px] text-slate-700 leading-relaxed">
                                {item.highlights[0]}
                            </div>
                        )
                    )}
                </div>

                {/* Paper Footer */}
                <div className="pt-2.5 border-t border-slate-300/80 flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold text-slate-700 truncate">
                        {item.metrics}
                    </span>
                    {item.snapshots && item.snapshots.length > 0 ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-cyan-700 shrink-0">
                            <Monitor size={12} />
                            Device UI
                        </span>
                    ) : item.groupedSystems ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-cyan-700 shrink-0">
                            <Layers size={12} />
                            5 Systems
                        </span>
                    ) : null}
                </div>
            </div>
        </motion.article>
    );
};

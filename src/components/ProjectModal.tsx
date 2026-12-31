'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Globe, Github, Sparkles, CheckCircle2, Monitor, Smartphone, ArrowUpRight } from 'lucide-react';
import { useThemeStore } from '@/src/store/themeStore';
import type { GroupedSystemItem } from './PinnedWireShowcase';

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
    images?: string[];
    snapshots?: SnapshotItem[];
    groupedSystems?: GroupedSystemItem[];
    logo?: string;
    liveLink: string;
    repoLink: string;
    statusBadge?: string;
    clientOrDomain?: string;
    metrics?: string;
    highlights?: string[];
    builtWithAI?: boolean;
}

interface ProjectModalProps {
    project: Project | null;
    onClose: () => void;
}

export const ProjectModal: React.FC<ProjectModalProps> = ({ project, onClose }) => {
    const { theme } = useThemeStore();
    const [imageState, setImageState] = useState<{ projectId: string | null; index: number }>({
        projectId: null,
        index: 0,
    });
    const [deviceView, setDeviceView] = useState<'laptop' | 'mobile'>('laptop');
    const [snapshotState, setSnapshotState] = useState<{ projectId: string | null; index: number }>({
        projectId: null,
        index: 0,
    });
    const [groupedState, setGroupedState] = useState<{ projectId: string | null; index: number }>({
        projectId: null,
        index: 0,
    });
    const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

    useEffect(() => {
        if (project) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [project]);

    if (!project) return null;

    const snapshots = project.snapshots || [];
    const hasSnapshots = snapshots.length > 0;
    const currentSnapshotIndex = snapshotState.projectId === project.id && snapshots.length > 0
        ? snapshotState.index % snapshots.length
        : 0;

    const groupedSystems = project.groupedSystems || [];
    const hasGroupedSystems = groupedSystems.length > 0;
    const currentGroupedIndex = groupedState.projectId === project.id && groupedSystems.length > 0
        ? groupedState.index % groupedSystems.length
        : 0;
    const activeGroupedSystem = hasGroupedSystems ? groupedSystems[currentGroupedIndex] : null;

    const images = (project.images && project.images.length > 0 ? project.images : [project.mockup])
        .filter(img => img && img.trim() !== '');

    const currentImageIndex = imageState.projectId === project.id && images.length > 0
        ? imageState.index % images.length
        : 0;

    const nextImage = () => {
        setImageState({ projectId: project.id, index: (currentImageIndex + 1) % images.length });
    };

    const prevImage = () => {
        setImageState({ projectId: project.id, index: (currentImageIndex - 1 + images.length) % images.length });
    };

    return (
        <AnimatePresence>
            {project && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/90 backdrop-blur-sm"
                    />

                    {/* Modal Content */}
                    <motion.div
                        key={project.id}
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className={`relative w-full max-w-5xl border rounded-2xl overflow-hidden shadow-2xl flex flex-col md:flex-row max-h-[90vh] transition-colors duration-500 ${theme === 'dark' ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'}`}
                    >
                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 z-50 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white transition-colors"
                        >
                            <X size={24} />
                        </button>

                        {/* Left: Interactive Device Snapshot Frame OR Image Carousel */}
                        <div className="w-full md:w-3/5 relative bg-slate-950 flex flex-col items-center justify-center group overflow-hidden min-h-[340px] md:min-h-[520px] p-4">
                            {hasSnapshots ? (
                                <div className="w-full h-full flex flex-col items-center justify-between gap-3">
                                    {/* Top Controls: Device Format Toggle + Snapshot Screen Tabs */}
                                    <div className="w-full flex flex-wrap items-center justify-between gap-2 z-20 pr-10 md:pr-0">
                                        <div className="inline-flex rounded-lg bg-black/60 border border-gray-800 p-1">
                                            <button
                                                type="button"
                                                onClick={() => setDeviceView('laptop')}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                                                    deviceView === 'laptop'
                                                        ? 'bg-cyan-500 text-white'
                                                        : 'text-gray-400 hover:text-white'
                                                }`}
                                            >
                                                <Monitor size={13} />
                                                Laptop
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setDeviceView('mobile')}
                                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition-colors ${
                                                    deviceView === 'mobile'
                                                        ? 'bg-cyan-500 text-white'
                                                        : 'text-gray-400 hover:text-white'
                                                }`}
                                            >
                                                <Smartphone size={13} />
                                                Mobile
                                            </button>
                                        </div>

                                        {snapshots.length > 1 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {snapshots.map((snap, sIdx) => (
                                                    <button
                                                        key={snap.src}
                                                        type="button"
                                                        onClick={() => setSnapshotState({ projectId: project.id, index: sIdx })}
                                                        className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors ${
                                                            sIdx === currentSnapshotIndex
                                                                ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                                                                : 'bg-black/40 text-gray-400 border-gray-800 hover:text-white'
                                                        }`}
                                                    >
                                                        {snap.label}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* Laptop / Mobile Scrollable Frame */}
                                    {deviceView === 'laptop' ? (
                                        <div className="w-full max-w-[620px] flex flex-col items-center">
                                            <div className="w-full rounded-t-xl border-4 border-gray-800 bg-gray-900 shadow-2xl overflow-hidden">
                                                {/* Browser Chrome */}
                                                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-800/90 border-b border-gray-700">
                                                    <span className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                                                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
                                                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
                                                    <div className="ml-2 flex-1 bg-black/50 rounded px-2.5 py-0.5 text-[10px] font-mono text-gray-300 truncate">
                                                        {project.liveLink || project.clientOrDomain}
                                                    </div>
                                                </div>
                                                {/* Scrollable Screen */}
                                                <div className="relative h-[280px] md:h-[360px] device-scroller bg-white">
                                                    {loadedSrc !== snapshots[currentSnapshotIndex].src && (
                                                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-cyan-400 z-10 gap-2">
                                                            <div className="w-7 h-7 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
                                                            <span className="text-[11px] font-mono text-slate-300">Loading UI snapshot...</span>
                                                        </div>
                                                    )}
                                                    <img
                                                        src={snapshots[currentSnapshotIndex].src}
                                                        alt={`${project.name} - ${snapshots[currentSnapshotIndex].label}`}
                                                        decoding="async"
                                                        onLoad={() => setLoadedSrc(snapshots[currentSnapshotIndex].src)}
                                                        onError={() => setLoadedSrc(snapshots[currentSnapshotIndex].src)}
                                                        className="w-full h-auto block"
                                                    />
                                                </div>
                                            </div>
                                            {/* Laptop Base */}
                                            <div className="w-[106%] h-3 bg-gradient-to-b from-gray-700 to-gray-800 rounded-b-xl border-t border-gray-600" />
                                        </div>
                                    ) : (
                                        <div className="w-[240px] sm:w-[270px] rounded-[2rem] border-[6px] border-gray-800 bg-gray-900 shadow-2xl overflow-hidden flex flex-col">
                                            {/* Mobile Notch Bar */}
                                            <div className="flex items-center justify-center py-1.5 bg-gray-900 border-b border-gray-800">
                                                <div className="w-16 h-2.5 rounded-full bg-black border border-gray-800" />
                                            </div>
                                            {/* Scrollable Mobile Viewport */}
                                            <div className="relative h-[340px] md:h-[390px] device-scroller bg-white">
                                                {loadedSrc !== snapshots[currentSnapshotIndex].src && (
                                                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/90 text-cyan-400 z-10 gap-2">
                                                        <div className="w-7 h-7 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
                                                        <span className="text-[11px] font-mono text-slate-300">Loading UI snapshot...</span>
                                                    </div>
                                                )}
                                                <img
                                                    src={snapshots[currentSnapshotIndex].src}
                                                    alt={`${project.name} mobile - ${snapshots[currentSnapshotIndex].label}`}
                                                    decoding="async"
                                                    onLoad={() => setLoadedSrc(snapshots[currentSnapshotIndex].src)}
                                                    onError={() => setLoadedSrc(snapshots[currentSnapshotIndex].src)}
                                                    className="w-full h-auto block"
                                                />
                                            </div>
                                            <div className="py-1.5 flex justify-center bg-gray-900 border-t border-gray-800">
                                                <div className="w-12 h-1 rounded-full bg-gray-700" />
                                            </div>
                                        </div>
                                    )}

                                    <p className="text-[11px] text-gray-400">
                                        Scroll inside the {deviceView} screen to explore the full UI snapshot
                                    </p>
                                </div>
                            ) : hasGroupedSystems && activeGroupedSystem ? (
                                <div className="w-full h-full flex flex-col justify-between gap-4 p-2 sm:p-4">
                                    <div>
                                        <p className="text-[11px] font-semibold uppercase tracking-widest text-cyan-400 mb-3">
                                            Select a Management System ({groupedSystems.length} Platforms)
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {groupedSystems.map((sys, idx) => (
                                                <button
                                                    key={sys.id}
                                                    type="button"
                                                    onClick={() => setGroupedState({ projectId: project.id, index: idx })}
                                                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                                                        idx === currentGroupedIndex
                                                            ? 'bg-cyan-500 text-white border-cyan-500 shadow-lg shadow-cyan-500/20'
                                                            : 'bg-white/5 text-gray-300 border-gray-800 hover:border-cyan-500/40'
                                                    }`}
                                                >
                                                    {sys.logo && (
                                                        <img
                                                            src={sys.logo}
                                                            alt={sys.name}
                                                            className="w-4 h-4 object-contain"
                                                        />
                                                    )}
                                                    <span>{sys.badge}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-gray-800 bg-gray-900/80 p-5 space-y-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                {activeGroupedSystem.logo && (
                                                    <div className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 p-1.5 flex items-center justify-center shrink-0">
                                                        <img
                                                            src={activeGroupedSystem.logo}
                                                            alt={activeGroupedSystem.name}
                                                            className="w-full h-full object-contain"
                                                        />
                                                    </div>
                                                )}
                                                <div>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                                        {activeGroupedSystem.badge}
                                                    </span>
                                                    <h3 className="text-xl font-bold text-white">
                                                        {activeGroupedSystem.name}
                                                    </h3>
                                                    <p className="text-xs font-mono text-gray-400">
                                                        {activeGroupedSystem.domain.replace('https://', '')}
                                                    </p>
                                                </div>
                                            </div>
                                            <a
                                                href={activeGroupedSystem.domain}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white text-xs font-semibold shrink-0 transition-colors"
                                            >
                                                Visit Live <ArrowUpRight size={14} />
                                            </a>
                                        </div>

                                        <div>
                                            <h4 className="text-xs font-semibold uppercase text-gray-400 mb-1">
                                                Problem Solved
                                            </h4>
                                            <p className="text-sm text-gray-200 leading-relaxed">
                                                {activeGroupedSystem.problemSolved}
                                            </p>
                                        </div>

                                        <div>
                                            <h4 className="text-xs font-semibold uppercase text-gray-400 mb-2">
                                                Individual Highlights
                                            </h4>
                                            <ul className="space-y-1.5">
                                                {activeGroupedSystem.highlights.map((hl, i) => (
                                                    <li key={i} className="flex items-start gap-2 text-xs text-gray-300 leading-relaxed">
                                                        <CheckCircle2 size={14} className="text-cyan-400 shrink-0 mt-0.5" />
                                                        <span>{hl}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            ) : images.length > 0 ? (
                                <>
                                    {images[currentImageIndex] && loadedSrc !== images[currentImageIndex] && (
                                        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 text-cyan-400 z-10 gap-2">
                                            <div className="w-7 h-7 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
                                            <span className="text-[11px] font-mono text-slate-300">Loading mockup...</span>
                                        </div>
                                    )}
                                    <AnimatePresence mode="wait">
                                        {images[currentImageIndex] && (
                                            <motion.img
                                                key={currentImageIndex}
                                                src={images[currentImageIndex]}
                                                alt={project.name}
                                                decoding="async"
                                                onLoad={() => setLoadedSrc(images[currentImageIndex])}
                                                onError={() => setLoadedSrc(images[currentImageIndex])}
                                                initial={{ opacity: 0, x: 20 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                exit={{ opacity: 0, x: -20 }}
                                                transition={{ duration: 0.3 }}
                                                className="w-full h-full object-contain"
                                            />
                                        )}
                                    </AnimatePresence>
                                </>
                            ) : (
                                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-slate-950 via-cyan-950/40 to-slate-900">
                                    {project.logo && (
                                        <img
                                            src={project.logo}
                                            alt={`${project.name} logo`}
                                            className="w-16 h-16 object-contain rounded-xl bg-white/5 p-2 border border-white/10 mb-4"
                                        />
                                    )}
                                    {project.statusBadge && (
                                        <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 mb-3">
                                            {project.statusBadge}
                                        </span>
                                    )}
                                    <h3 className="text-2xl md:text-3xl font-bold text-white mb-2">
                                        {project.name}
                                    </h3>
                                    {project.clientOrDomain && (
                                        <p className="text-cyan-400 font-mono text-sm mb-3">
                                            {project.clientOrDomain}
                                        </p>
                                    )}
                                    {project.metrics && (
                                        <p className="text-gray-300 text-xs md:text-sm max-w-md bg-white/5 border border-white/10 rounded-xl px-4 py-2">
                                            {project.metrics}
                                        </p>
                                    )}
                                </div>
                            )}

                            {!hasSnapshots && images.length > 1 && (
                                <>
                                    <button
                                        onClick={prevImage}
                                        className="absolute left-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <ChevronLeft size={24} />
                                    </button>
                                    <button
                                        onClick={nextImage}
                                        className="absolute right-4 p-2 bg-black/50 hover:bg-black/80 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        <ChevronRight size={24} />
                                    </button>
                                    {/* Indicators */}
                                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                                        {images.map((_, i) => (
                                            <div
                                                key={i}
                                                className={`w-2 h-2 rounded-full transition-colors ${i === currentImageIndex ? 'bg-cyan-500' : 'bg-gray-500'}`}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                        {/* Right: Project Details */}
                        <div className={`w-full md:w-2/5 p-6 md:p-8 overflow-y-auto backdrop-blur-md transition-colors duration-500 ${theme === 'dark' ? 'bg-gray-900/50' : 'bg-gray-50/50'}`}>
                            <div className="mb-6">
                                <div className="flex flex-wrap items-center gap-2 mb-2">
                                    <span className="text-xs font-bold uppercase tracking-wider text-cyan-500">
                                        {project.statusBadge || project.category}
                                    </span>
                                    {project.builtWithAI && (
                                        <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-400 border border-purple-500/25">
                                            <Sparkles size={11} />
                                            AI-Augmented Delivery
                                        </span>
                                    )}
                                </div>
                                <h2 className={`text-2xl md:text-3xl font-bold mb-2 transition-colors duration-500 ${theme === 'dark' ? 'text-white' : 'text-gray-900'}`}>
                                    {project.name}
                                </h2>
                                {project.metrics && (
                                    <p className="text-xs font-medium text-cyan-500/90">
                                        {project.metrics}
                                    </p>
                                )}
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <h3 className={`text-sm font-semibold uppercase mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>The Problem</h3>
                                    <p className={`leading-relaxed transition-colors duration-500 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                        {project.problem}
                                    </p>
                                </div>

                                <div>
                                    <h3 className={`text-sm font-semibold uppercase mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Description</h3>
                                    <p className={`leading-relaxed transition-colors duration-500 ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                        {project.description}
                                    </p>
                                </div>

                                {project.highlights && project.highlights.length > 0 && (
                                    <div>
                                        <h3 className={`text-sm font-semibold uppercase mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>Key Engineering Highlights</h3>
                                        <ul className="space-y-2">
                                            {project.highlights.map((item, idx) => (
                                                <li key={idx} className={`flex items-start gap-2 text-sm leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                                    <CheckCircle2 size={15} className="text-cyan-500 shrink-0 mt-0.5" />
                                                    <span>{item}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}

                                <div>
                                    <h3 className="text-sm font-semibold text-gray-400 uppercase mb-2">Tech Stack</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {project.techStack.map((tech) => (
                                            <span
                                                key={tech}
                                                className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full text-sm text-cyan-400"
                                            >
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="flex flex-wrap gap-4 pt-4">
                                    {project.liveLink && (
                                        <a
                                            href={project.liveLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-white rounded-xl transition-colors font-medium"
                                        >
                                            <Globe size={18} />
                                            Visit Live Site
                                        </a>
                                    )}
                                    {project.repoLink && (
                                        <a
                                            href={project.repoLink}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`flex items-center gap-2 px-6 py-3 rounded-xl transition-colors font-medium border ${theme === 'dark' ? 'bg-gray-800 hover:bg-gray-700 text-white border-gray-700' : 'bg-white hover:bg-gray-100 text-gray-900 border-gray-200'}`}
                                        >
                                            <Github size={18} />
                                            Repository
                                        </a>
                                    )}
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

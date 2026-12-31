'use client';

import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, GraduationCap, Award, Calendar, MapPin } from 'lucide-react';
import { useThemeStore } from '@/src/store/themeStore';

export interface EducationItem {
    id: string;
    level: string;
    title: string;
    specialization: string;
    institution: string;
    year: string;
    score: string;
    highlight: string;
}

interface EducationModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: EducationItem[];
}

export const EducationModal: React.FC<EducationModalProps> = ({ isOpen, onClose, items }) => {
    const { theme } = useThemeStore();

    useEffect(() => {
        if (!isOpen) return;
        document.body.style.overflow = 'hidden';
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', onKeyDown);
        return () => {
            document.body.style.overflow = 'unset';
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [isOpen, onClose]);

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-6">
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="absolute inset-0 bg-black/85 backdrop-blur-sm"
                    />

                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 16 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 16 }}
                        transition={{ duration: 0.2 }}
                        className={`relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-2xl border shadow-2xl p-6 md:p-8 ${
                            theme === 'dark'
                                ? 'bg-gray-900 border-gray-800 text-white'
                                : 'bg-white border-gray-200 text-gray-900'
                        }`}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close education timeline"
                            className={`absolute top-4 right-4 p-2 rounded-full transition-colors ${
                                theme === 'dark'
                                    ? 'bg-gray-800 hover:bg-gray-700 text-gray-300'
                                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                            }`}
                        >
                            <X size={18} />
                        </button>

                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-400">
                                <GraduationCap size={22} />
                            </div>
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-400">
                                    Academic &amp; Qualification Timeline
                                </span>
                                <h2 className="text-xl md:text-2xl font-bold">
                                    Education &amp; Credentials
                                </h2>
                            </div>
                        </div>

                        <div className="relative pl-6 space-y-5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-px before:bg-cyan-500/30">
                            {items.map((edu) => (
                                <div
                                    key={edu.id}
                                    className={`relative p-4 rounded-xl border transition-colors ${
                                        theme === 'dark'
                                            ? 'bg-black/50 border-gray-800 hover:border-cyan-500/40'
                                            : 'bg-gray-50 border-gray-200 hover:border-cyan-500/40'
                                    }`}
                                >
                                    <span className="absolute -left-[22px] top-5 w-3 h-3 rounded-full bg-cyan-500 ring-4 ring-cyan-500/20" />

                                    <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                                        <div>
                                            <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400">
                                                {edu.level}
                                            </span>
                                            <h3 className="text-sm md:text-base font-bold leading-snug">
                                                {edu.title}
                                            </h3>
                                        </div>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
                                            <Award size={12} />
                                            {edu.score}
                                        </span>
                                    </div>

                                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs mb-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                        <span className="inline-flex items-center gap-1">
                                            <MapPin size={12} className="text-cyan-500" />
                                            {edu.institution}
                                        </span>
                                        <span className="inline-flex items-center gap-1 font-mono">
                                            <Calendar size={12} className="text-cyan-500" />
                                            {edu.year}
                                        </span>
                                    </div>

                                    <p className={`text-xs leading-relaxed ${theme === 'dark' ? 'text-gray-300' : 'text-gray-700'}`}>
                                        {edu.highlight}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

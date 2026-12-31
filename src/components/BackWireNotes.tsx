'use client';

import React from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';

export interface EngineeringNoteItem {
    id: string;
    tag: string;
    sentence: string;
    detail?: string;
}

interface BackWireNotesProps {
    notes: EngineeringNoteItem[];
    scrollYProgress: MotionValue<number>;
    shouldReduceMotion?: boolean;
    onSelectNote?: (note: EngineeringNoteItem) => void;
    onCardEnter?: () => void;
    onCardLeave?: () => void;
}

const MINI_ANGLES = [1.8, -1.5, 1.2, -2.0, 1.4, -1.1];

export const BackWireNotes: React.FC<BackWireNotesProps> = ({
    notes,
    scrollYProgress,
    shouldReduceMotion = false,
    onSelectNote,
    onCardEnter,
    onCardLeave,
}) => {
    // Flows in the OPPOSITE direction (left-to-right) as foreground project cards slide right-to-left
    const xOpposite = useTransform(scrollYProgress, [0, 1], [-320, 160]);

    if (!notes || notes.length === 0) return null;

    return (
        <div className="hidden md:flex items-start absolute left-0 right-0 top-[2%] z-0 overflow-x-clip py-2">
            <motion.div
                style={{ x: shouldReduceMotion ? 0 : xOpposite, willChange: 'transform' }}
                className="flex items-start gap-7 px-10 opacity-85"
            >
                {notes.map((note, idx) => {
                    const angle = MINI_ANGLES[idx % MINI_ANGLES.length];
                    const hoverAngle = angle + (idx % 2 === 0 ? 3.2 : -3.2);
                    return (
                        <motion.button
                            type="button"
                            key={note.id}
                            onClick={() => onSelectNote?.(note)}
                            onMouseEnter={onCardEnter}
                            onMouseLeave={onCardLeave}
                            initial={shouldReduceMotion ? false : { rotate: angle }}
                            whileHover={
                                shouldReduceMotion
                                    ? undefined
                                    : {
                                          rotate: hoverAngle,
                                          y: -4,
                                          scale: 1.05,
                                          transition: {
                                              type: 'spring',
                                              stiffness: 260,
                                              damping: 10,
                                          },
                                      }
                            }
                            style={{ transformOrigin: '50% 4px' }}
                            className="w-[215px] lg:w-[235px] min-h-[104px] shrink-0 relative px-6 py-4 flex flex-col justify-center text-left cursor-pointer focus:outline-none"
                        >
                            {/* Small Pin on Back Wire */}
                            <span
                                aria-hidden="true"
                                className="absolute top-1 left-1/2 -translate-x-1/2 z-20 w-2.5 h-2.5 rounded-full bg-slate-800 border border-white/50 shadow"
                            />

                            <img
                                src="/projects/realworld-projects/papers/torn-paper-mini.webp"
                                alt=""
                                aria-hidden="true"
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-fill select-none opacity-90 brightness-95 pointer-events-none"
                            />

                            <span className="relative z-10 text-slate-800 block">
                                <span className="block text-[9px] font-bold uppercase tracking-widest text-cyan-800 mb-1">
                                    {note.tag}
                                </span>
                                <span className="block text-[11px] font-medium leading-snug text-slate-800">
                                    {note.sentence}
                                </span>
                            </span>
                        </motion.button>
                    );
                })}
            </motion.div>
        </div>
    );
};

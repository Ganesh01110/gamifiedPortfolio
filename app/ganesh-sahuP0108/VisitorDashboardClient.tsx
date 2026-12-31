'use client';

import React, { useEffect, useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { RefreshCw, Trash2, Globe, FileText, Users, MapPin, ArrowLeft, Search } from 'lucide-react';
import type { VisitRecord } from '@/src/lib/visitStore';

export default function VisitorDashboardClient() {
    const [records, setRecords] = useState<VisitRecord[]>([]);
    const [storageMode, setStorageMode] = useState<'redis' | 'file' | 'memory'>('file');
    const [loading, setLoading] = useState(true);
    const [filterType, setFilterType] = useState<'all' | 'page_visit' | 'resume_click'>('all');
    const [searchQuery, setSearchQuery] = useState('');

    const fetchLogs = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/track-visit', { cache: 'no-store' });
            if (res.ok) {
                const data = await res.json();
                setRecords(data.records || []);
                setStorageMode(data.storageMode || 'memory');
            }
        } catch {
            // Ignore fetch errors
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const handleClear = async () => {
        if (!confirm('Clear all recorded visitor logs?')) return;
        await fetch('/api/track-visit', { method: 'DELETE' });
        await fetchLogs();
    };

    const stats = useMemo(() => {
        const pageVisits = records.filter((r) => r.eventType === 'page_visit').length;
        const resumeClicks = records.filter((r) => r.eventType === 'resume_click').length;
        const uniqueLocations = new Set(records.map((r) => `${r.city}, ${r.country}`)).size;
        return { total: records.length, pageVisits, resumeClicks, uniqueLocations };
    }, [records]);

    const filteredRecords = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return records.filter((r) => {
            if (filterType !== 'all' && r.eventType !== filterType) return false;
            if (!q) return true;
            return (
                r.ip.toLowerCase().includes(q) ||
                r.city.toLowerCase().includes(q) ||
                r.country.toLowerCase().includes(q) ||
                r.browser.toLowerCase().includes(q) ||
                r.os.toLowerCase().includes(q) ||
                r.referer.toLowerCase().includes(q) ||
                r.path.toLowerCase().includes(q)
            );
        });
    }, [records, filterType, searchQuery]);

    return (
        <main className="min-h-screen bg-[#060913] text-slate-100 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-6">
                    <div>
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:underline mb-2"
                        >
                            <ArrowLeft size={13} />
                            Back to Portfolio
                        </Link>
                        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">
                            Visitor &amp; Resume Telemetry
                        </h1>
                        <p className="text-xs md:text-sm text-slate-400 mt-1">
                            Real-time IP, geolocation, device, and resume-open logs · Storage Mode:{' '}
                            <span className="font-mono text-cyan-400 uppercase">{storageMode}</span>
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={fetchLogs}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500 text-xs font-medium transition-colors"
                        >
                            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
                            Refresh
                        </button>
                        <button
                            type="button"
                            onClick={handleClear}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-red-950/50 border border-red-800/60 hover:bg-red-900/60 text-red-300 text-xs font-medium transition-colors"
                        >
                            <Trash2 size={14} />
                            Clear Logs
                        </button>
                    </div>
                </div>

                {/* Hosting Persistence Hint if in Memory Mode */}
                {storageMode === 'memory' && (
                    <div className="p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-amber-200 text-xs leading-relaxed">
                        <strong>Serverless Persistence Tip:</strong> Running in ephemeral memory mode. For persistent logs across Vercel/serverless restarts, set{' '}
                        <code className="bg-black/40 px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_URL</code> and{' '}
                        <code className="bg-black/40 px-1.5 py-0.5 rounded">UPSTASH_REDIS_REST_TOKEN</code> in your hosting environment variables.
                    </div>
                )}

                {/* KPI Strip */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                            <span>Total Events</span>
                            <Users size={15} className="text-cyan-400" />
                        </div>
                        <div className="text-2xl font-bold">{stats.total}</div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                            <span>Website Visits</span>
                            <Globe size={15} className="text-emerald-400" />
                        </div>
                        <div className="text-2xl font-bold text-emerald-400">{stats.pageVisits}</div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                            <span>Resume Clicks</span>
                            <FileText size={15} className="text-purple-400" />
                        </div>
                        <div className="text-2xl font-bold text-purple-400">{stats.resumeClicks}</div>
                    </div>
                    <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
                        <div className="flex items-center justify-between text-slate-400 text-xs mb-1">
                            <span>Unique Locations</span>
                            <MapPin size={15} className="text-amber-400" />
                        </div>
                        <div className="text-2xl font-bold text-amber-400">{stats.uniqueLocations}</div>
                    </div>
                </div>

                {/* Filters & Search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex gap-2">
                        {[
                            { key: 'all', label: 'All Events' },
                            { key: 'page_visit', label: 'Website Visits' },
                            { key: 'resume_click', label: 'Resume Clicks' },
                        ].map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setFilterType(tab.key as typeof filterType)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                                    filterType === tab.key
                                        ? 'bg-cyan-500 text-white border-cyan-500'
                                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-cyan-500/40'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full sm:w-72">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search IP, city, country, browser..."
                            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-500"
                        />
                    </div>
                </div>

                {/* Telemetry Table */}
                <div className="rounded-2xl border border-slate-800 bg-slate-900/60 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                                <tr>
                                    <th className="px-4 py-3">Time (IST)</th>
                                    <th className="px-4 py-3">Event</th>
                                    <th className="px-4 py-3">IP Address</th>
                                    <th className="px-4 py-3">Location</th>
                                    <th className="px-4 py-3">Device / Browser</th>
                                    <th className="px-4 py-3">Path</th>
                                    <th className="px-4 py-3">Referer</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-800/70">
                                {loading ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                            Loading telemetry logs...
                                        </td>
                                    </tr>
                                ) : filteredRecords.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-8 text-center text-slate-400">
                                            No matching visitor logs recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    filteredRecords.map((rec) => (
                                        <tr key={rec.id} className="hover:bg-slate-800/40 transition-colors">
                                            <td className="px-4 py-3 font-mono whitespace-nowrap text-slate-300">
                                                {rec.timestampIST}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                                                        rec.eventType === 'resume_click'
                                                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                                                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                                    }`}
                                                >
                                                    {rec.eventType === 'resume_click' ? 'Resume Click' : 'Page Visit'}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 font-mono text-cyan-400 whitespace-nowrap">
                                                {rec.ip}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {rec.city}, {rec.region}, {rec.country}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-slate-300">
                                                {rec.device} · {rec.browser} ({rec.os})
                                            </td>
                                            <td className="px-4 py-3 font-mono text-slate-300 whitespace-nowrap">
                                                {rec.path}
                                            </td>
                                            <td className="px-4 py-3 text-slate-400 max-w-[200px] truncate" title={rec.referer}>
                                                {rec.referer}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </main>
    );
}

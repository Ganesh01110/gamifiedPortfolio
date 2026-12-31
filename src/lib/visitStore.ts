import fs from 'fs';
import path from 'path';
import type { NextRequest } from 'next/server';

export interface VisitRecord {
    id: string;
    eventType: 'page_visit' | 'resume_click';
    timestampIST: string;
    createdAtIso: string;
    ip: string;
    country: string;
    region: string;
    city: string;
    path: string;
    referer: string;
    browser: string;
    os: string;
    device: string;
    userAgent: string;
}

const REDIS_KEY = 'portfolio:visits:v1';
const MAX_RECORDS = 500;
const LOCAL_FILE = path.join(process.cwd(), '.data', 'visits.json');

// In-memory ring buffer fallback for read-only serverless environments without Redis
const globalForVisits = globalThis as unknown as { __portfolioVisits?: VisitRecord[] };
if (!globalForVisits.__portfolioVisits) {
    globalForVisits.__portfolioVisits = [];
}

function hasRedisConfig(): boolean {
    return Boolean(process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN);
}

export function getStorageMode(): 'redis' | 'file' | 'memory' {
    if (hasRedisConfig()) return 'redis';
    try {
        const dir = path.dirname(LOCAL_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        return 'file';
    } catch {
        return 'memory';
    }
}

export function extractClientIp(req: NextRequest): string {
    const raw =
        req.headers.get('x-vercel-forwarded-for') ||
        req.headers.get('x-forwarded-for') ||
        req.headers.get('cf-connecting-ip') ||
        req.headers.get('x-real-ip') ||
        '127.0.0.1';
    return raw.split(',')[0].trim();
}

function isPrivateOrLocalIp(ip: string): boolean {
    return (
        ip === '127.0.0.1' ||
        ip === '::1' ||
        ip.startsWith('10.') ||
        ip.startsWith('192.168.') ||
        ip.startsWith('172.16.') ||
        ip === 'Unknown IP'
    );
}

export async function extractGeo(
    req: NextRequest,
    ip: string
): Promise<{ country: string; region: string; city: string }> {
    const headerCountry = req.headers.get('x-vercel-ip-country') || req.headers.get('cf-ipcountry') || '';
    const headerRegion = req.headers.get('x-vercel-ip-country-region') || '';
    const headerCity = req.headers.get('x-vercel-ip-city') || '';

    if (headerCountry || headerCity) {
        return {
            country: headerCountry || 'Unknown',
            region: decodeURIComponent(headerRegion || 'Unknown'),
            city: decodeURIComponent(headerCity || 'Unknown'),
        };
    }

    if (isPrivateOrLocalIp(ip)) {
        return { country: 'Localhost', region: 'Local', city: 'Dev Machine' };
    }

    try {
        const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
            signal: AbortSignal.timeout(1500),
            headers: { 'User-Agent': 'PortfolioTelemetry/1.0' },
        });
        if (res.ok) {
            const data = await res.json();
            return {
                country: data.country_name || data.country || 'Unknown',
                region: data.region || 'Unknown',
                city: data.city || 'Unknown',
            };
        }
    } catch {
        // Ignore geolocation timeout/network failures
    }

    return { country: 'Unknown', region: 'Unknown', city: 'Unknown' };
}

export function parseUserAgent(ua: string): { browser: string; os: string; device: string } {
    const lower = ua.toLowerCase();
    let device = 'Desktop';
    if (/bot|crawl|spider|slurp|headless/i.test(lower)) device = 'Bot';
    else if (/mobile|iphone|android.*mobile/i.test(lower)) device = 'Mobile';
    else if (/ipad|tablet/i.test(lower)) device = 'Tablet';

    let os = 'Other';
    if (lower.includes('windows')) os = 'Windows';
    else if (lower.includes('mac os') || lower.includes('macintosh')) os = 'macOS';
    else if (lower.includes('android')) os = 'Android';
    else if (lower.includes('iphone') || lower.includes('ipad')) os = 'iOS';
    else if (lower.includes('linux')) os = 'Linux';

    let browser = 'Other';
    if (lower.includes('edg/')) browser = 'Edge';
    else if (lower.includes('chrome/') && !lower.includes('edg/')) browser = 'Chrome';
    else if (lower.includes('firefox/')) browser = 'Firefox';
    else if (lower.includes('safari/') && !lower.includes('chrome/')) browser = 'Safari';

    return { browser, os, device };
}

export async function recordVisit(
    req: NextRequest,
    eventType: 'page_visit' | 'resume_click',
    visitedPath = '/'
): Promise<VisitRecord> {
    const now = new Date();
    const ip = extractClientIp(req);
    const userAgent = req.headers.get('user-agent') || 'Unknown';
    const referer = req.headers.get('referer') || 'Direct';
    const geo = await extractGeo(req, ip);
    const uaInfo = parseUserAgent(userAgent);

    const record: VisitRecord = {
        id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`,
        eventType,
        timestampIST: now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
        createdAtIso: now.toISOString(),
        ip,
        country: geo.country,
        region: geo.region,
        city: geo.city,
        path: visitedPath,
        referer,
        browser: uaInfo.browser,
        os: uaInfo.os,
        device: uaInfo.device,
        userAgent,
    };

    if (hasRedisConfig()) {
        try {
            const url = process.env.UPSTASH_REDIS_REST_URL!;
            const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
            await fetch(`${url}/pipeline`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify([
                    ['LPUSH', REDIS_KEY, JSON.stringify(record)],
                    ['LTRIM', REDIS_KEY, 0, MAX_RECORDS - 1],
                ]),
            });
            return record;
        } catch (err) {
            console.warn('[VisitStore] Redis write failed, falling back:', err);
        }
    }

    // Local file fallback
    try {
        const dir = path.dirname(LOCAL_FILE);
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        let existing: VisitRecord[] = [];
        if (fs.existsSync(LOCAL_FILE)) {
            existing = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf-8')) as VisitRecord[];
        }
        const updated = [record, ...existing].slice(0, MAX_RECORDS);
        fs.writeFileSync(LOCAL_FILE, JSON.stringify(updated, null, 2));
        return record;
    } catch {
        // Ephemeral memory fallback
        globalForVisits.__portfolioVisits = [record, ...(globalForVisits.__portfolioVisits || [])].slice(0, MAX_RECORDS);
        return record;
    }
}

export async function getVisits(): Promise<{ records: VisitRecord[]; storageMode: 'redis' | 'file' | 'memory' }> {
    if (hasRedisConfig()) {
        try {
            const url = process.env.UPSTASH_REDIS_REST_URL!;
            const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
            const res = await fetch(`${url}/lrange/${REDIS_KEY}/0/${MAX_RECORDS - 1}`, {
                headers: { Authorization: `Bearer ${token}` },
                cache: 'no-store',
            });
            if (res.ok) {
                const json = await res.json();
                const list = Array.isArray(json.result)
                    ? (json.result as string[]).map((raw) => JSON.parse(raw) as VisitRecord)
                    : [];
                return { records: list, storageMode: 'redis' };
            }
        } catch (err) {
            console.warn('[VisitStore] Redis read failed:', err);
        }
    }

    try {
        if (fs.existsSync(LOCAL_FILE)) {
            const parsed = JSON.parse(fs.readFileSync(LOCAL_FILE, 'utf-8')) as VisitRecord[];
            return { records: parsed, storageMode: 'file' };
        }
    } catch {
        // Ignore fs read errors
    }

    return { records: globalForVisits.__portfolioVisits || [], storageMode: getStorageMode() };
}

export async function clearVisits(): Promise<void> {
    if (hasRedisConfig()) {
        try {
            const url = process.env.UPSTASH_REDIS_REST_URL!;
            const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
            await fetch(`${url}/del/${REDIS_KEY}`, {
                method: 'POST',
                headers: { Authorization: `Bearer ${token}` },
            });
        } catch {
            // Ignore
        }
    }
    try {
        if (fs.existsSync(LOCAL_FILE)) fs.writeFileSync(LOCAL_FILE, '[]');
    } catch {
        // Ignore
    }
    globalForVisits.__portfolioVisits = [];
}

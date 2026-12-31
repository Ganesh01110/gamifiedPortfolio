import { NextRequest, NextResponse } from 'next/server';
import { recordVisit, getVisits, clearVisits } from '@/src/lib/visitStore';

export async function POST(req: NextRequest) {
    try {
        let visitedPath = '/';
        try {
            const body = await req.json();
            if (typeof body?.path === 'string' && body.path.startsWith('/')) {
                visitedPath = body.path.slice(0, 120);
            }
        } catch {
            // Body is optional
        }

        if (visitedPath.includes('ganesh-sahuP0108')) {
            return NextResponse.json({ skipped: true });
        }

        const record = await recordVisit(req, 'page_visit', visitedPath);
        return NextResponse.json({ success: true, id: record.id });
    } catch (error) {
        console.error('[TrackVisit] Error:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}

export async function GET() {
    try {
        const data = await getVisits();
        return NextResponse.json(data, {
            headers: { 'Cache-Control': 'no-store' },
        });
    } catch (error) {
        console.error('[TrackVisit GET] Error:', error);
        return NextResponse.json({ records: [], storageMode: 'memory' }, { status: 500 });
    }
}

export async function DELETE() {
    try {
        await clearVisits();
        return NextResponse.json({ success: true });
    } catch (error) {
        console.error('[TrackVisit DELETE] Error:', error);
        return NextResponse.json({ success: false }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import productionProjectsData from '@/src/data/productionProjects.json';

/**
 * @openapi
 * /api/production-projects:
 *   get:
 *     summary: Retrieve production and client project showcase data
 *     description: Returns professional client deployments, grouped enterprise management systems, and delivery metrics.
 *     responses:
 *       200:
 *         description: Success
 */
export async function GET() {
    return NextResponse.json(productionProjectsData);
}

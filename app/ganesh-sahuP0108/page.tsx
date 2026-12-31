import type { Metadata } from 'next';
import VisitorDashboardClient from './VisitorDashboardClient';

export const metadata: Metadata = {
    title: 'Visitor Telemetry | Portfolio Admin',
    robots: {
        index: false,
        follow: false,
        nocache: true,
    },
};

export default function HiddenVisitorDashboardPage() {
    return <VisitorDashboardClient />;
}

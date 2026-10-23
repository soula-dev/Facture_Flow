import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { AnalyticsTimeframe } from '@/types';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const timeframe = (searchParams.get('timeframe') || 'daily') as AnalyticsTimeframe;
    const userId = searchParams.get('userId') || req.headers.get('x-user-id') || undefined;

    // Single server-side aggregation avoids 4 separate round-trips and eliminates client-side over-fetching
    const analytics = db.getAnalyticsSummary(timeframe);
    const allFactures = db.getFactures();
    const recentFactures = allFactures.slice(0, 6);

    const userMap = new Map(db.users.map((u) => [u.id, u]));
    const recentAudits = db.auditLogs.slice(0, 5).map((l) => ({
      ...l,
      user: l.userId ? userMap.get(l.userId) || null : null,
    }));

    // Filter low stock efficiently on server without sending thousands of products over the wire
    const lowStockProducts = db.products
      .filter((p) => p.quantitySellable <= p.minStockThreshold)
      .slice(0, 10);

    return NextResponse.json({
      success: true,
      analytics,
      recentFactures,
      lowStockProducts,
      recentAudits,
    });
  } catch (error: any) {
    console.error('Dashboard aggregation failed:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Server error' },
      { status: 500 }
    );
  }
}

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireActiveActor } from '@/lib/viewer-guard';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  const { errorResponse } = await requireActiveActor(req, ['ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const [items, categories] = await Promise.all([
      prisma.item.findMany({
        where: { status: 'ACTIVE', type: 'CONSUMABLE' },
        select: {
          id: true,
          code: true,
          name: true,
          unit: true,
          usageUnit: true,
          conversionRatio: true,
          minStockAlert: true,
          brand: true,
          categoryId: true,
          category: { select: { id: true, name: true, code: true } },
          stockLots: {
            where: { quantityRemaining: { gt: 0 } },
            select: { quantityRemaining: true },
          },
        },
        orderBy: { name: 'asc' },
      }),
      prisma.category.findMany({
        where: { type: 'CONSUMABLE' },
        select: { id: true, code: true, name: true },
        orderBy: { name: 'asc' },
      }),
    ]);

    const mapped = items.map((item) => {
      const currentStock = item.stockLots.reduce((sum, lot) => sum + (lot.quantityRemaining || 0), 0);
      return {
        id: item.id,
        code: item.code,
        name: item.name,
        unit: item.unit,
        usageUnit: item.usageUnit,
        conversionRatio: item.conversionRatio,
        minStockAlert: item.minStockAlert,
        brand: item.brand,
        categoryId: item.categoryId,
        categoryName: item.category?.name || '',
        currentStock,
        isLowStock: currentStock <= item.minStockAlert,
      };
    });

    return NextResponse.json({ items: mapped, categories });
  } catch (error) {
    console.error('GET /api/admin/procurement/inventory-items error:', error);
    return NextResponse.json({ error: 'ไม่สามารถโหลดรายการพัสดุในคลังได้' }, { status: 500 });
  }
}

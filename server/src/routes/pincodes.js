const express = require('express');
const router = express.Router();
const prisma = require('../db');

/**
 * GET /api/pincodes
 * Paginated list of all pincodes with optional search and taluk filter.
 * 
 * Query params:
 *   page   - Page number (default: 1)
 *   limit  - Items per page (default: 20, max: 100)
 *   search - Optional search term (matches pincode or area name)
 *   taluk  - Optional taluk filter
 *   sortBy - Sort field: 'pincode' | 'areaName' | 'taluk' (default: 'pincode')
 *   order  - Sort order: 'asc' | 'desc' (default: 'asc')
 */
router.get('/', async (req, res) => {
  try {
    let { page, limit, search, taluk, sortBy, order } = req.query;

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 20));
    sortBy = ['pincode', 'areaName', 'taluk', 'district'].includes(sortBy) ? sortBy : 'pincode';
    order = order === 'desc' ? 'desc' : 'asc';

    // Build where clause
    const where = {};
    const conditions = [];

    if (search && search.trim()) {
      const term = search.trim();
      conditions.push({
        OR: [
          { pincode: { contains: term } },
          { areaName: { contains: term } },
        ],
      });
    }

    if (taluk && taluk.trim()) {
      conditions.push({ taluk: { contains: taluk.trim() } });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    const [records, total] = await Promise.all([
      prisma.pincode.findMany({
        where,
        orderBy: { [sortBy]: order },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.pincode.count({ where }),
    ]);

    res.json({
      data: records,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error fetching pincodes:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/pincodes/stats
 * Summary statistics about the pincode dataset.
 */
router.get('/stats', async (req, res) => {
  try {
    const [totalRecords, uniquePincodes, uniqueTaluks, uniqueDistricts] = await Promise.all([
      prisma.pincode.count(),
      prisma.pincode.groupBy({ by: ['pincode'] }),
      prisma.pincode.groupBy({ by: ['taluk'], where: { taluk: { not: '' } } }),
      prisma.pincode.groupBy({ by: ['district'] }),
    ]);

    // Count delivery vs non-delivery
    const deliveryCount = await prisma.pincode.count({
      where: { deliveryStatus: 'Delivery' },
    });

    res.json({
      totalRecords,
      uniquePincodes: uniquePincodes.length,
      uniqueTaluks: uniqueTaluks.length,
      uniqueDistricts: uniqueDistricts.length,
      deliveryOffices: deliveryCount,
      nonDeliveryOffices: totalRecords - deliveryCount,
      taluks: uniqueTaluks.map(t => t.taluk).sort(),
    });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/pincodes/:pincode
 * Get all areas/post offices for a specific 6-digit pincode.
 * Also returns nearby pincodes (same first 4 digits).
 */
router.get('/:pincode', async (req, res) => {
  try {
    const { pincode } = req.params;

    // Validate pincode format
    if (!/^\d{6}$/.test(pincode)) {
      return res.status(400).json({
        error: 'Invalid pincode format. Must be exactly 6 digits.',
      });
    }

    const areas = await prisma.pincode.findMany({
      where: { pincode },
      orderBy: { areaName: 'asc' },
    });

    if (areas.length === 0) {
      return res.status(404).json({
        error: `No data found for pincode ${pincode}`,
      });
    }

    // Find nearby pincodes (same first 4 digits)
    const prefix = pincode.substring(0, 4);
    const nearbyRaw = await prisma.pincode.findMany({
      where: {
        pincode: { startsWith: prefix },
        NOT: { pincode },
      },
      distinct: ['pincode'],
      select: { pincode: true },
      orderBy: { pincode: 'asc' },
      take: 10,
    });

    res.json({
      pincode,
      areas,
      nearby: nearbyRaw.map(r => r.pincode),
    });
  } catch (err) {
    console.error('Error fetching pincode detail:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

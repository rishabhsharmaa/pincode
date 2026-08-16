const express = require('express');
const router = express.Router();
const prisma = require('../db');

/**
 * GET /api/areas?search=koramangala
 * Search pincodes by area/locality name (partial, case-insensitive match).
 * 
 * Query params:
 *   search - Search term (required, min 2 chars)
 *   page   - Page number (default: 1)
 *   limit  - Items per page (default: 20, max: 100)
 */
router.get('/', async (req, res) => {
  try {
    let { search, page, limit } = req.query;

    if (!search || search.trim().length < 2) {
      return res.status(400).json({
        error: 'Search query must be at least 2 characters long.',
      });
    }

    page = Math.max(1, parseInt(page) || 1);
    limit = Math.min(100, Math.max(1, parseInt(limit) || 20));

    const term = search.trim();

    const where = {
      areaName: { contains: term },
    };

    const [results, total] = await Promise.all([
      prisma.pincode.findMany({
        where,
        orderBy: [{ areaName: 'asc' }, { pincode: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.pincode.count({ where }),
    ]);

    res.json({
      search: term,
      data: results,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    console.error('Error searching areas:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;

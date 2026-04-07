/**
 * Shared pagination helper for API endpoints.
 * Usage:
 *   import { getPagination, paginatedResponse } from '../utils/pagination.js';
 *   const pag = getPagination(req.query);
 *   const [data, total] = await Promise.all([
 *     Model.find(filter).skip(pag.skip).limit(pag.limit),
 *     Model.countDocuments(filter),
 *   ]);
 *   res.json(paginatedResponse(data, total, pag));
 */

export function getPagination(query) {
  const page = Math.max(1, parseInt(query.page) || 1);
  // limit=0 means no limit (return all). Default to 0 (all) when not specified.
  const rawLimit = query.limit !== undefined ? parseInt(query.limit) : 0;
  const limit = rawLimit > 0 ? Math.min(500, rawLimit) : 0;
  const skip = limit > 0 ? (page - 1) * limit : 0;
  return { page, limit, skip };
}

export function paginatedResponse(data, total, { page, limit }) {
  return {
    data,
    pagination: {
      page,
      limit: limit || total,
      total,
      pages: limit > 0 ? Math.ceil(total / limit) : 1,
    },
  };
}

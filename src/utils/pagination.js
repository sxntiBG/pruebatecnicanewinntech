export function buildPagination(query) {
  const page = Math.max(parseInt(query.page ?? '1', 10), 1)
  const limit = Math.min(Math.max(parseInt(query.limit ?? '10', 10), 1), 100)
  const skip = (page - 1) * limit
  const sort = query.sort || 'createdAt:desc'

  const [field, dirRaw] = sort.split(':')
  const dir = (dirRaw || 'asc').toLowerCase() === 'desc' ? -1 : 1
  const sortOpt = { [field]: dir }

  return { page, limit, skip, sortOpt }
}
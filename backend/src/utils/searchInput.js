function literalSearch(value) {
  return typeof value === 'string' ? value.trim().slice(0, 120).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') : '';
}

function pagination(page, limit, defaults) {
  const bounded = (value, fallback, max) => {
    const number = Number(value);
    return Number.isSafeInteger(number) && number > 0 ? Math.min(number, max) : fallback;
  };
  return [bounded(page, 1, 1000), bounded(limit, defaults, 100)];
}

module.exports = { literalSearch, pagination };

// Plain short text from a request (blocks tricks like {"$ne": 1} and huge values).
export const text = (v, max = 60) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

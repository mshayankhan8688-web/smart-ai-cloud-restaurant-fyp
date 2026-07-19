export function serializeDoc<T = Record<string, unknown>>(doc: unknown): T {
  const raw =
    doc && typeof doc === 'object' && 'toObject' in doc && typeof doc.toObject === 'function'
      ? (doc as { toObject: () => Record<string, unknown> }).toObject()
      : { ...(doc as Record<string, unknown>) };

  const result: Record<string, unknown> = { ...raw };
  delete result._id;
  delete result.__v;
  delete result.createdAt;
  delete result.updatedAt;

  for (const [key, value] of Object.entries(result)) {
    if (value instanceof Date) {
      result[key] = value.toISOString();
    } else if (Array.isArray(value)) {
      result[key] = value.map((item) =>
        item instanceof Date
          ? item.toISOString()
          : typeof item === 'object' && item !== null
            ? serializeDoc(item)
            : item
      );
    }
  }

  if (raw.createdAt instanceof Date) {
    result.createdAt = raw.createdAt.toISOString();
  } else if (typeof raw.createdAt === 'string') {
    result.createdAt = raw.createdAt;
  }

  if (raw.updatedAt instanceof Date) {
    result.updatedAt = raw.updatedAt.toISOString();
  } else if (typeof raw.updatedAt === 'string') {
    result.updatedAt = raw.updatedAt;
  }

  if (raw.completedAt instanceof Date) {
    result.completedAt = raw.completedAt.toISOString();
  } else if (typeof raw.completedAt === 'string') {
    result.completedAt = raw.completedAt;
  }

  return result as T;
}

export function serializeDocs<T = Record<string, unknown>>(docs: unknown[]): T[] {
  return docs.map((doc) => serializeDoc<T>(doc));
}

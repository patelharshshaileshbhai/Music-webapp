// Helper to serialize data with BigInt values for JSON responses
// Prisma can return BigInt for certain database fields which JSON.stringify can't handle

export function serializeData<T>(data: T): T {
    return JSON.parse(
        JSON.stringify(data, (_, value) =>
            typeof value === 'bigint' ? Number(value) : value
        )
    )
}

// Alternative: Convert BigInt to string to preserve precision for very large numbers
export function serializeDataToString<T>(data: T): T {
    return JSON.parse(
        JSON.stringify(data, (_, value) =>
            typeof value === 'bigint' ? value.toString() : value
        )
    )
}

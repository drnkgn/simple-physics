export function isNumber(value: unknown): boolean {
    return typeof value === "number" ||
           (typeof value === "string" && value.trim() !== "" && !isNaN(Number(value)));
}

export function getObjectProperties(obj: any) {
    const properties = new Map<string, any>();

    if (obj === null || typeof obj !== 'object') return properties;

    for (const [key, value] of Object.entries(obj)) {
        properties.set(key, value);
    }

    let proto = Object.getPrototypeOf(obj);
    while (proto && proto !== Object.prototype) {
        const descriptors = Object.getOwnPropertyDescriptors(proto);

        for (const [key, descriptor] of Object.entries(descriptors)) {

            if (
                key !== 'constructor' &&
                typeof descriptor.get === 'function' &&
                !properties.has(key)

            ) {
                try {
                    properties.set(key, obj[key]);
                } catch {
                    // Ignore getters that throw
                }
            }
        }

        proto = Object.getPrototypeOf(proto);
    }

    return properties;
}

export function safeDeepIterate(
    obj: any,
    callback: (key: string, value: any, path: string, isExpandable: boolean, parent: string) => void,
    visited = new WeakSet(),
    path = ''
) {
    if (obj === null || typeof obj !== 'object') return;
    if (visited.has(obj)) return;

    visited.add(obj);

    try {
        const properties = getObjectProperties(obj)
        for (const [key, value] of properties) {
            const currentPath = path ? `${path}.${key}` : key
            const isExpandable = typeof value === 'object'
                || Array.isArray(value)

            callback(key, value, currentPath, isExpandable, path)

            if (value !== null && typeof value === 'object') {
                safeDeepIterate(value, callback, visited, currentPath)
            }
        }
    } finally {
        visited.delete(obj)
    }
}

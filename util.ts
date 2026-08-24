export function safeDeepIterate(
    obj: any,
    callback: (key: string, value: any, path: string, isExpandable: boolean, parent: string) => void,
    visited = new WeakSet(),
    path = ''
) {
    if (obj === null || typeof obj !== 'object') return;
    if (visited.has(obj)) return;

    visited.add(obj);

    for (const [key, value] of Object.entries(obj)) {
        const currentPath = path ? `${path}.${key}` : key
        const isExpandable = typeof value === 'object'
            || Array.isArray(value)

        callback(key, value, currentPath, isExpandable, path)

        if (value !== null && typeof value === 'object') {
            safeDeepIterate(value, callback, visited, currentPath)
        }
    }
}

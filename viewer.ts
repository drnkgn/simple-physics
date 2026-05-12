import type { Polygon } from "./polygon.js";

export function view(obj: Polygon) {
    const viewer = $("#viewer")

    for (const [key, val] of Object.entries(obj)) {
        const strval = JSON.stringify(val, (_, v) => 
            typeof v === "number" ? v.toFixed(3) : v
        ).replaceAll('"', "")

        viewer.append(`
            <span>${key}</span>
            <span class="truncate cursor-pointer">${strval}</span>
        `)
    }
}

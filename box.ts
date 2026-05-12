import { Vec2 } from "./math.js"
import { Polygon } from "./polygon.js"

export class Box extends Polygon {
    constructor(
        x: number, y: number,
        w: number, h: number,
        style: string
    ) {
        const vertices = [
            new Vec2( x,         y + h ),
            new Vec2( x + w,     y + h ),
            new Vec2( x + w,     y     ),
            new Vec2( x,         y     ),
        ]

        super(vertices, style)
    }

    set pos(v: Vec2) {
        for (const vertex of this.vertices) {
            vertex.x += v.x
            vertex.y += v.y
        }
    }
}

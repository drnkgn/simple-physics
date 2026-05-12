import { Vec2 } from "./math.js"

export class CollisionData {
    penetration: number
    normal: Vec2
    refEdgeIdx: number

    constructor(
        penetration: number = 0,
        normal: Vec2 = new Vec2(0, 0),
        refEdgeIdx: number = 0
    ) {
        this.penetration = penetration
        this.normal = normal
        this.refEdgeIdx = refEdgeIdx
    }
}

export class CollisionManifold {
    points: Vec2[]

    constructor(points: Vec2[]) {
        this.points = points
    }
}

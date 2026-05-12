import { Vec2 } from "./math.js";
import { CollisionData } from "./collision.js";
import type { Polygon } from "./polygon.js";

export class CollisionSAT {
    private shapeA: Polygon
    private shapeB: Polygon

    constructor(shapeA: Polygon, shapeB: Polygon) {
        this.shapeA = shapeA
        this.shapeB = shapeB
    }

    areColliding(outCD: CollisionData): boolean {
        let smallestOverlap = Infinity
        let axisWithSmallestOverlap = new Vec2(0, 0)

        const normals = [...this.shapeA.normals, ...this.shapeB.normals]
        for (const normal of normals) {
            const p1 = this.shapeA.project(normal)
            const p2 = this.shapeB.project(normal)

            if (!p1.overlapped(p2)) {
                return false
            } else {
                const overlap = p1.getOverlap(p2)

                if (overlap < smallestOverlap) {
                    smallestOverlap = overlap
                    axisWithSmallestOverlap = normal
                }
            }
        }

        /// TODO: refactor this into sat completely
        const [_, bestIndex] = this.findMaxSeparation()

        outCD.normal = axisWithSmallestOverlap
        outCD.penetration = smallestOverlap
        outCD.refEdgeIdx = bestIndex

        return true
    }

    findMaxSeparation(): [number, number] {
        let maxSeparation = -Infinity
        let bestIndex = -1
        for (let i = 0; i < this.shapeA.count; i++) {
            const n1 = this.shapeA.normals[i]!
            const v1 = this.shapeA.vertices[i]!

            /// get the smallest projection of any of shapeB's vertices that
            /// points to v1 on n1
            let si = Infinity
            for (const v2 of this.shapeB.vertices) {
                const sij = Vec2.dot(n1, Vec2.sub(v2, v1))
                if (sij < si) {
                    si = sij
                }
            }

            if (si > maxSeparation) {
                maxSeparation = si
                bestIndex = i
            }
        }

        return [maxSeparation, bestIndex]
    }
}

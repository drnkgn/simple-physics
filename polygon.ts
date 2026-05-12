import type { Renderable } from "./common.js"
import { Line } from "./line.js"
import { Projection, Vec2 } from "./math.js"
import { Point } from "./point.js"

export class Polygon implements Renderable {
    points: Point[]
    style: string
    edges: Line[]

    constructor(
        vertices: Vec2[],
        style: string,
    ) {
        this.style = style
        this.points = []
        this.edges = []

        const listeners = window.gameCtx.renderEvents
        const mouse = window.gameCtx.mouse
        const watcher = window.gameCtx.watcher

        listeners[`poly_${Math.floor(Math.random()*1000)}`] = () => {
            if (this.mouseInPolygon(mouse.pos.x, mouse.pos.y) &&
                mouse.clicked
            ) {
                watcher.view(this)
            }
        }

        for (let i = 0; i < vertices.length; i++) {
            const p = new Point(vertices[i]!!)

            this.points.push(p)
            this.edges.push(
                new Line(
                    vertices[i]!!,
                    vertices[(i+1)%vertices.length]!!,
                    style
                )
            )
        }
    }

    get vertices() {
        return this.points.map(p => p.point)
    }

    get count() {
        return this.vertices.length
    }

    project(axis: Vec2) {
        const vertices = this.vertices
        const proj = []
        for (const vertex of vertices) {
            proj.push(Vec2.dot(axis, vertex))
        }

        return new Projection(Math.min(...proj), Math.max(...proj))
    }

    get normals(): Vec2[] {
        const normals: Vec2[] = []
        for (const edge of this.edges) {
            const norm = edge.toVec().perp().normalize()
            normals.push(norm)
        }

        return normals
    }

    resetEdgesStyle() {
        for (const edge of this.edges)
            edge.style = this.style
    }

    render() {
        for (const edge of this.edges) {
            edge.render()
        }
    }

    private mouseInPolygon(mx: number, my: number) {
        const normals = this.normals
        for (const normal of normals) {
            const p1 = this.project(normal)
            const p2 = Vec2.dot(normal, new Vec2(mx, my))

            if (p1.max < p2 || p2 < p1.min)
                return false
        }

        return true
    }
}

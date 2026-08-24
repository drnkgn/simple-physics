import type { Renderable } from "./common.js";
import { type Vec2 } from "./math.js";

const MOUSE_RADIUS = 4

export class Point implements Renderable {
    point: Vec2

    constructor(point: Vec2) {
        this.point = point

        const listeners = window.gameCtx.renderEvents
        const mouse = window.gameCtx.mouse

        listeners[`point_${Math.floor(Math.random()*1000)}`] = () => {
            if (this.mouseInPointRadius(mouse.pos.x, mouse.pos.y)) {
                this.render()
                this.onHover()
            }
        }
    }

    render() {
        const ctx = window.gameCtx.canvasCtx
        ctx.strokeStyle = "rgb(0 255 255)"
        ctx.beginPath()
        ctx.ellipse(this.point.x, this.point.y, MOUSE_RADIUS, MOUSE_RADIUS, 0, 0, 2*Math.PI)
        ctx.stroke()
    }

    onHover() { }

    onClick() { }

    private mouseInPointRadius(mx: number, my: number) {
        const dx = this.point.x - mx
        const dy = this.point.y - my
        return dx*dx + dy*dy <= MOUSE_RADIUS*MOUSE_RADIUS
    }

    toString() {
        return this.point.toString()
    }

    toJSON() {
        return this.point.toString()
    }
}

import type { Renderable } from "./common.js"
import { Vec2 } from "./math.js"

export class Line implements Renderable {
    v1: Vec2
    v2: Vec2
    style: string

    constructor(v1: Vec2, v2: Vec2, style: string = 'rgb(0 0 0)') {
        this.v1 = v1
        this.v2 = v2
        this.style = style
    }

    render() {
        const ctx = window.gameCtx.canvasCtx

        ctx.beginPath()
        ctx.strokeStyle = this.style
        ctx.moveTo(this.v1.x, this.v1.y)
        ctx.lineTo(this.v2.x, this.v2.y)
        ctx.stroke()
    }

    toVec() {
        return Vec2.sub(this.v2, this.v1)
    }
}

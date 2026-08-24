import type { Renderable } from "./common.js"

export class Vec2 implements Renderable {
    x: number
    y: number

    constructor(x: number, y: number) {
        this.x = x
        this.y = y
    }

    static sub(l: Vec2, r: Vec2) {
        return new Vec2(l.x - r.x, l.y - r.y)
    }

    static add(l: Vec2, r: Vec2) {
        return new Vec2(l.x + r.x, l.y + r.y)
    }

    static dot(l: Vec2, r: Vec2) {
        return l.x*r.x + l.y*r.y
    }

    mult(s: number) {
        return new Vec2(this.x*s, this.y*s)
    }

    normalize() {
        const mag = Math.sqrt(this.x*this.x + this.y*this.y)

        return new Vec2(this.x/mag, this.y/mag)
    }

    perp() {
        return new Vec2(this.y*-1, this.x)
    }

    abs() {
        return new Vec2(Math.abs(this.x), Math.abs(this.y))
    }

    render() {
        const ctx = window.gameCtx.canvasCtx
        const headLength = 10
        const angle = Math.atan2(this.y, this.x)

        ctx.strokeStyle = "rgb(0 0 0)"
        ctx.fillStyle = "rgb(0 0 0)"
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(this.x, this.y)
        ctx.stroke()

        ctx.beginPath()
        ctx.moveTo(this.x, this.y)
        ctx.lineTo(this.x - headLength * Math.cos(angle - Math.PI / 6),
                   this.y - headLength * Math.sin(angle - Math.PI / 6))
        ctx.lineTo(this.x - headLength * Math.cos(angle + Math.PI / 6),
                   this.y - headLength * Math.sin(angle + Math.PI / 6))
        ctx.lineTo(this.x, this.y)
        ctx.closePath()
        ctx.fill()
    }

    toString() {
        return `(${this.x.toFixed(2)}, ${this.y.toFixed(2)})`
    }

    toJSON() {
        return this.toString()
    }
}

export class Projection {
    min: number
    max: number

    constructor(min: number, max: number) {
        this.min = min
        this.max = max
    }

    overlapped(o: Projection) {
        return this.max > o.min && o.max > this.min
    }

    getOverlap(o: Projection) {
        if (this.overlapped(o)) {
            return Math.min(this.max, o.max) - Math.max(this.min, o.min)
        }

        return 0
    }
}

export namespace Mutil {
    export const degToRad = (deg: number): number => deg * (Math.PI / 180)
}

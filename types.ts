import type { Watcher } from "./debug"
import type { Vec2 } from "./math"

type Listener = (() => void)

interface MouseEvents {
    pos: Vec2,
    clicked: boolean
}

export interface GameContext {
    canvas: HTMLCanvasElement
    canvasCtx: CanvasRenderingContext2D
    mouse: MouseEvents,
    renderEvents: { [key: string]: Listener }
    watcher: Watcher
}

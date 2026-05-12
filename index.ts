import { Watcher } from "./debug.js"
import { Vec2 } from "./math.js"
import { Box } from "./box.js"
import { CollisionSAT } from "./sat.js"
import type { GameContext } from "./types.js"
import { view } from "./viewer.js"

declare global {
    interface Window {
        gameCtx: GameContext
    }
}

const canvas = document.getElementById("canvas") as HTMLCanvasElement
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D
const watcher = new Watcher()
const gameContext: GameContext = {
    canvas: canvas,
    canvasCtx: ctx,
    mouse: {
        pos: new Vec2(0, 0),
        clicked: false
    },
    renderEvents: { },
    watcher: watcher
}

window.gameCtx = gameContext

type KeyMap = {
    [key: string]: boolean
}

const box1 = new Box(100, 100, 50, 50, "rgb(255 0 0)")
const box2 = new Box(200, 200, 100, 50, "rgb(0 255 0)")

let keys: KeyMap = {}

let lastTime = performance.now()
let currTime = lastTime
let deltaTime = 0
let counter = 0

let direction = new Vec2(0, 0)

const handleElEvents = () => {
    document.addEventListener("keydown", (e) => {
        keys[e.code] = true
    })

    document.addEventListener("keyup", (e) => {
        keys[e.code] = false
    })

    canvas.addEventListener("mousemove", (e) => {
        gameContext.mouse.pos.x = e.offsetX
        gameContext.mouse.pos.y = e.offsetY
    })

    canvas.addEventListener("mouseup", (_) => {
        gameContext.mouse.clicked = false
    })

    canvas.addEventListener("mousedown", (_) => {
        gameContext.mouse.clicked = true
    })
}
handleElEvents()

const handleRenderEvents = () => {
    Object.values(gameContext.renderEvents).forEach(f => {
        f()
    })
}

view(box1)

let satA = new CollisionSAT(box1, box2)
let satB = new CollisionSAT(box2, box1)
const mainLoop = () => {
    currTime = performance.now()
    deltaTime = (currTime - lastTime)/1000
    lastTime = currTime

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    direction = new Vec2(0, 0)
    if (keys["KeyA"])
        direction.x += -1
    if (keys["KeyD"])
        direction.x += 1
    if (keys["KeyW"])
        direction.y += -1
    if (keys["KeyS"])
        direction.y += 1

    box1.pos = new Vec2(
        200 * deltaTime * direction.x,
        200 * deltaTime * direction.y
    )

    const [, refEdgeAIdx] = satA.findMaxSeparation()
    const [, refEdgeBIdx] = satB.findMaxSeparation()

    const searchDirection = box1.normals[refEdgeAIdx]!!
    let incEdgeIdx = 0
    let minDot = Infinity
    for (const [i, norm] of box2.normals.entries()) {
        const dot = Vec2.dot(searchDirection, norm)
        if (dot < minDot) {
            minDot = dot
            incEdgeIdx = i
        }
    }

    const refEdgeA = box1.edges[refEdgeAIdx]!!
    const refEdgeB = box1.edges[refEdgeBIdx]!!
    box1.resetEdgesStyle()
    refEdgeA.style = 'rgb(0 0 255)'

    const incEdge = box2.edges[incEdgeIdx]!!
    box2.resetEdgesStyle()
    incEdge.style = 'rgb(0 0 255)'

    box1.render()
    box2.render()

    if (counter >= 0.5) {
        counter = 0
        watcher.watch("fps", (1000/(deltaTime*1000)).toFixed(2))
        watcher.watch("deltaTime", deltaTime)
    } else {
        counter += deltaTime
    }

    watcher.handle()
    handleRenderEvents()

    requestAnimationFrame(mainLoop)
}

mainLoop()

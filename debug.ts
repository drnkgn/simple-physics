import type { Renderable } from "./common.js";
import type { Polygon } from "./polygon.js";

type WatchList = {
    [key: string]: {
        el: HTMLSpanElement,
        val: string,
        rendered: boolean
    }
}

export class Watcher {
    selectedPoly: Polygon|null
    watchlist: WatchList
    leftSidebarHtml: JQuery<HTMLDivElement>

    constructor() {
        this.selectedPoly = null
        this.watchlist = {}
        this.leftSidebarHtml = $("#info-sidebar-left")
    }

    watch(key: string, value: string|Object|Renderable) {
        const strval = JSON.stringify(value, (_, v) => 
            typeof v === "number" ? v.toFixed(3) : v
        ).replaceAll('"', "")

        if (this.watchlist[key] == null) {
            const node = $(`
                <span>${key}</span>
                <div class='flex gap-[5px] items-center'>
                    <span id='strval'>${strval}</span>
                </div>
            `)
            const valNode = node.find("#strval").removeAttr("id")

            this.leftSidebarHtml.append(node)
            this.watchlist[key] = {
                el: valNode.get()[0]!!,
                val: strval,
                rendered: false
            }
        } else {
            this.watchlist[key].el.innerText = strval
            this.watchlist[key].val = strval
        }
    }

    view(obj: Polygon) {
        this.selectedPoly = obj
    }

    handle() {
        if (!this.selectedPoly) return
    }
}

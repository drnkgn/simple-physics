import type { Renderable } from "./common.js";
import type { Polygon } from "./polygon.js";
import { isNumber, safeDeepIterate } from "./util.js";

type Ref = {
    value: () => string
}

type WatchList = {
    [key: string]: {
        el: HTMLSpanElement,
        val: string|WatchGraph,
        rendered: boolean,
    }
}

type WatchGraph = {
    [key: string]: {
        el: HTMLSpanElement,
        val: string|WatchGraph,
        objRef: any|Ref,
        rendered: boolean,
        leaf: boolean
    }
}

export class Watcher {
    selectedPoly: Polygon|null
    watchList: WatchList
    watchGraph: WatchGraph
    leftSidebarHtml: JQuery<HTMLDivElement>

    constructor() {
        this.selectedPoly = null
        this.watchList = {}
        this.watchGraph = {}
        this.leftSidebarHtml = $("#info-sidebar-left")
    }

    private stringify(value: any) {
        return JSON.stringify(value, (_, v) => 
            typeof v === "number" ? v.toFixed(3) : v
        ).replaceAll('"', "")
    }

    watch(key: string, value: string|Object|Renderable) {
        const strval = this.stringify(value)

        if (this.watchList[key] == null) {
            const node = $(`
                <span>${key}</span>
                <div class='flex gap-[5px] items-center'>
                    <span id='strval'>${strval}</span>
                </div>
            `)
            const valNode = node.find("#strval").removeAttr("id")

            this.leftSidebarHtml.append(node)
            this.watchList[key] = {
                el: valNode.get()[0]!!,
                val: strval,
                rendered: false,
            }
        } else {
            this.watchList[key].el.innerText = strval
            this.watchList[key].val = strval
        }
    }

    view(obj: Polygon) {
        if (this.selectedPoly !== obj) {
            this.clear()
            this.selectedPoly = obj
        }
    }

    clear() {
        this.selectedPoly = null
        this.watchGraph = {}
        $('#info-sidebar-right').empty()
    }

    render() {
        if (!this.selectedPoly) return;

        if (Object.keys(this.watchGraph).length === 0) {
            this.createWatchGraph()
        } else {
            for (const [_, value] of Object.entries(this.watchGraph)) {
                if (value.leaf) {
                    let v = value.objRef?.value()
                    v = isNumber(v) ? Number(v).toFixed(2) : v

                    $(value.el).find('#strval').text(v)
                    value.val = v
                }
            }
        }
    }

    private createWatchGraph() {
        if (!this.selectedPoly) return;

        const sideBar = $('#info-sidebar-right')

        this.watchGraph[''] = {
            el: document.createElement('span'),
            val: '',
            objRef: this.selectedPoly,
            rendered: false,
            leaf: false
        }

        safeDeepIterate(this.selectedPoly, (key, value, path, isExpandable, parent) => {
            const _key = path
            const deep = path.split('.').length

            let strval = this.stringify(value)
            if (isExpandable) {
                strval = value?.constructor?.name || 'Object'

                if (strval === 'Array') {
                    if (value.length === 0) {
                        strval = 'Empty Array'
                    } else {
                        const elementType = value[0].constructor.name || 'Object'
                        strval = `${elementType}[${value.length}]`
                    }
                }
            }

            if (!this.watchGraph[_key]) {
                let node = $(`<div></div>`)

                const header = $(`
                    <div
                        id='header-${path}'
                        class='grid grid-cols-[30px_3fr_7fr]'
                        style='margin-left: ${deep*12}px'
                    >
                        <span>${isExpandable ? '▶' : ''}</span>
                        <span>${key}</span>
                        <div class='min-w-0 flex gap-2'>
                            <span id='strval' class='block truncate'>
                                ${strval}
                            </span>
                        </div>
                    </div>
                `)

                node.append(header)

                if (isExpandable) {
                    const content = $(`
                        <div id='content-${path}'>
                        </div>
                    `).hide()

                    header.on('click', function () {
                        header.children().first().text(
                            content.is(":visible")
                                ? "▶"
                                : "▼"
                        )
                        content.slideToggle()
                    })

                    node.append(content)
                }

                if (parent !== '') {
                    const parentPathStr = parent.replaceAll('.', '\\.')
                    $(this.watchGraph[parent]!!.el)
                        .find(`#content-${parentPathStr}`)
                        .append(node)
                } else {
                    sideBar.append(node)
                }

                // if leaf node, create an object with a getter so that
                // reference is not lost
                let objRef = value
                if (!isExpandable) {
                    const p = this.watchGraph[parent]
                    objRef = {
                        value: () => p?.objRef?.[key]
                    }
                }

                this.watchGraph[_key] = {
                    el: node.get()[0]!!,
                    val: strval,
                    objRef: objRef,
                    rendered: false,
                    leaf: !isExpandable
                }
            }
        })

        if (!this.watchGraph['_close']) {
            const close = $(`
                <div class='p-4 cursor-pointer hover:underline'>
                    close
                </div>
            `).on('click', () => this.clear())

            this.watchGraph['_close'] = {
                el: close.get()[0]!!,
                val: '',
                objRef: null,
                rendered: true,
                leaf: false
            }

            sideBar.append(close)
        }
    }
}

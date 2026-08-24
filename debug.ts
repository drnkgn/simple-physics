import type { Renderable } from "./common.js";
import { Point } from "./point.js";
import type { Polygon } from "./polygon.js";
import { safeDeepIterate } from "./util.js";

type WatchList = {
    [key: string]: {
        el: HTMLSpanElement,
        val: string|WatchList,
        rendered: boolean,
        expanded: boolean
    }
}

export class Watcher {
    selectedPoly: Polygon|null
    genWatchList: WatchList
    objWatchList: WatchList
    leftSidebarHtml: JQuery<HTMLDivElement>

    constructor() {
        this.selectedPoly = null
        this.genWatchList = {}
        this.objWatchList = {}
        this.leftSidebarHtml = $("#info-sidebar-left")
    }

    private stringify(value: any) {
        return JSON.stringify(value, (_, v) => 
            typeof v === "number" ? v.toFixed(3) : v
        ).replaceAll('"', "")
    }

    watch(key: string, value: string|Object|Renderable) {
        const strval = this.stringify(value)

        if (this.genWatchList[key] == null) {
            const node = $(`
                <span>${key}</span>
                <div class='flex gap-[5px] items-center'>
                    <span id='strval'>${strval}</span>
                </div>
            `)
            const valNode = node.find("#strval").removeAttr("id")

            this.leftSidebarHtml.append(node)
            this.genWatchList[key] = {
                el: valNode.get()[0]!!,
                val: strval,
                rendered: false,
                expanded: false
            }
        } else {
            this.genWatchList[key].el.innerText = strval
            this.genWatchList[key].val = strval
        }
    }

    view(obj: Polygon) {
        this.selectedPoly = obj
    }

    render() {
        if (!this.selectedPoly) return;

        const sideBar = $('#info-sidebar-right')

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
                        strval = `${elementType}[]`
                    }
                }
            }

            if (!this.objWatchList[_key]) {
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
                    $(this.objWatchList[parent]!!.el)
                        .find(`#content-${parentPathStr}`)
                        .append(node)
                } else {
                    sideBar.append(node)
                }

                this.objWatchList[_key] = {
                    el: node.get()[0]!!,
                    val: strval,
                    rendered: false,
                    expanded: false
                }
            } else {
                $(this.objWatchList[_key].el).find('#strval').text(strval)
                this.objWatchList[_key].val = strval
            }
        })

        if (!this.objWatchList['_close']) {
            const close = $(`
                <div class='p-4 cursor-pointer hover:underline'>
                    close
                </div>
            `).on('click', () => {
                this.selectedPoly = null
                this.objWatchList = {}
                sideBar.empty()
            })

            this.objWatchList['_close'] = {
                el: close.get()[0]!!,
                val: '',
                rendered: true,
                expanded: false
            }

            sideBar.append(close)
        }
    }
}

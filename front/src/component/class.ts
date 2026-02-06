import { html, render } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { body, floating_container } from "./islands";

export type Room = "Category" | "Article" | "Channel"

export class Scene {
    public current_room: Room
    public supported_type: Source[]

    constructor() {
        this.current_room = "Category"
        this.supported_type = []
        // window.NtCategory.spread()
        this.setup()
    }

    setup() {
        window.ipc.postMessage(JSON.stringify({
            header: 100, body: ""
        }))
    }

    onSetup(supported: Source[]) {
        console.log("Setup!")
        this.supported_type = supported
        console.log(supported)
        window.NtCategory.spread()
    }

    getSupport(): Source[] {
        return this.supported_type
    }

    current() {
        return this.current_room
    }

    switch(room: Room) {
        this.current_room = room
        window.Menu.close()
    }
}

export type On = "Open" | "Close"

export class Menu {

    constructor() {
    }

    open() {
        switch (window.Scene.current()) {
            case "Article":
                render(article(), floating_container())
                break;
            case "Category":
                render(category(), floating_container())
                break;
            case "Channel":
                render(channel(), floating_container())
                break;
        }
    }

    close() {
        render(menu_button(), floating_container())
    }
}


export function menu_button() {
    return html`
    <button class="menu-button" @click=${() => {
            window.Menu.open()
            // render(menu_button_open(), floating_container())
        }}>
      ➕
    </button>
    `
}

function menu_close() {
    return html`
    <button class="menu-button" @click=${() => {
            window.Menu.close()
            // render(menu_button_idle(), floating_container())
        }}>
      ❌
    </button>`
}

function category() {
    return html`
    <button class="menu-button" @click=${() => {
            render(html`        
                    <input type="text" placeholder="New Category" id = "category">
                    <button @click=${() => {
                    window.NtCategory.register(document.querySelector<HTMLInputElement>("#category")!.value)
                }} >Register</button>
                    ${menu_close()}                
                `, floating_container())
        }}>
      ➕
    </button>
    <button class="menu-button" @click=${() => {
            // logic too
        }}>
      <b>Ar</b>
    </button>
    
    <button class="menu-button" @click=${() => {
            // logic too
        }}>
      <b>Ch</b>
    </button>
    ${menu_close()}
    `
}


function channel() {
    return html`
    <button class="menu-button" @click=${() => {
            window.NtCategory.spread()
            window.Scene.switch("Category")
        }}>
      <b>Ca</b>
    </button>
    <button class="menu-button" @click=${() => {
            // logic too
        }}>
      <b>Ar</b>
    </button>
    
    <button class="menu-button" @click=${register_channel}>
      <b>➕</b>
    </button>
    ${menu_close()}
    `
}

function register_channel() {
    render(html`        
                    <input type="text" placeholder="Channel Name" id = "channel">
                    <input type="text" placeholder="Url Source" id = "url">
                    <label for="source">Choose Source Type:</label>
                    <select name="source" id="source">
                        ${window.Scene.getSupport().map(source =>
        html`<option value = ${source.id}>
                                            ${source.name}
                                        </option>`
    )}
                    </select> 
                    <button @click=${() => {
            let channel = document.querySelector<HTMLInputElement>("#channel")!.value;
            let url = document.querySelector<HTMLInputElement>("#url")!.value;
            let id = document.querySelector<HTMLInputElement>("#source")!.value;
            let cat = window.Category.getId()
            window.NtChannel.register(channel, url, cat, parseInt(id))

        }} >Register</button>
                    ${menu_close()}                
                `, floating_container())

}


function article() {
    return html`
    <button class="menu-button" @click=${() => {
            window.NtCategory.spread()
            window.Scene.switch("Category")
        }}>
      <b>Ca</b>
    </button>
    <button class="menu-button" @click=${() => {
            // logic too\
        }}>
      <b>➕</b>
    </button>
    
    <button class="menu-button" @click=${() => {
            // logic too
        }}>
      <b>Ch</b>
    </button>
        ${menu_close()}
    `
}

export interface Message {
    header: number,
    body: string,
}
export type Focus =
    {
        exist: "No",
    } | {
        exist: "Yes",
        id: number,
    }

export type PayloadCategory = {
    id: number,
    name: string
}

export type Source = {
    id: number,
    name: SOURCE_TYPE
}

export type SOURCE_TYPE = "RSS" | "JSON" | "EMBED"

export type PayloadChannel = {
    id: number,
    name: string,
    url: string,
    source_type: SOURCE_TYPE,
}


export class Category {
    public current_id: number
    changeId(id: number) {
        this.current_id = id
    }
    getId(): number {
        return this.current_id
    }
    onSpread: (json: PayloadCategory[]) => void

    onLoad: (json: PayloadChannel[]) => void

    onDelete: () => void

    onEmpty: () => void

    onRegister: () => void

    constructor() {
        this.current_id = 0
        this.onDelete = () => {
            window.NtCategory.spread()
        }

        this.onRegister = () => {
            window.NtCategory.spread()
        }
        this.onEmpty = () => {
            console.log("empty!")
            window.Scene.switch("Channel")
            let content = html`
                <div class = "app"></div>
            `
            render(content, body())
        }

        this.onLoad = (payload: PayloadChannel[]) => {
            window.Scene.switch("Channel")
            let content = html`
        <div class="app">
            ${payload.map(item => html`
                <div class="card" @click = ${() => {
                    window.NtChannel.load(item.url)
                    let content = html`
                <div class = "app">
                    Wait for a bit alright!
                </div>
            `
                    render(content, body())
                }
                }>
                    <div class="container">
                        <h4><b>${item.name}</b></h4>
                        <button @click=${(e: Event) => {
                    e.stopPropagation()
                    window.NtChannel.delete(item.id)
                }} >🗑️</button>
                    </div>
                </div>
            `)}
        </div>
    `
            render(content, body());
        }
        this.onSpread = (payload: PayloadCategory[]) => {
            // console.log(payload)
            // let content = 
            render(html`
        <div class="app">
            ${payload.map(item => html`
                <div class="card" @click = ${() => {
                    window.NtCategory.load(item.id)
                    window.Category.changeId(item.id)
                }
                }>
                    <div class="container">
                        <h4><b>${item.name}</b></h4>
                        <button @click=${(e: Event) => {
                    e.stopPropagation()
                    window.NtCategory.delete(item.id)
                }

                } >🗑️</button>
                    </div>
                </div>
            `)}
        </div>
    `, body())
        }
    }

}

export class NtCategory {
    //@js-interface
    // Code: 10
    spread(): void {
        window.ipc.postMessage(JSON.stringify({ header: 10, body: "" }))
    }
    //@js-interface
    // Code: 11
    load(id: number): void {
        // console.log(id);
        window.ipc.postMessage(JSON.stringify({
            header: 11, body: JSON.stringify({
                id: id
            })
        }))
    }
    //@js-interface
    // Code: 12
    delete(id: number): void {
        window.ipc.postMessage(JSON.stringify({
            header: 12, body: JSON.stringify({
                id: id
            })
        }))
    }
    //@js-interface
    // Code: 13
    register(name: string): void {
        window.ipc.postMessage(JSON.stringify({
            header: 13, body: JSON.stringify({
                name: name
            })
        }))
    }

}

export type Rss = {
    title: string,
    url: string,
}



export class Channel {
    //@js-interface
    onSpread: (json: string) => void

    //@js-interface
    // onLoad: (payload: ChannelLoad[], source: Source) => void

    //@js-interface
    onDelete: () => void
    onLoadRss: (rss: Rss) => void
    onLoadEmbed: (url: string) => void
    onEmpty: () => void
    //@js-interface
    onRegister: () => void

    constructor() {
        this.onDelete = () => {
            window.NtCategory.load(window.Category.getId())
        }
        this.onLoadEmbed = (url) => {
            console.log("EMBED!");
            // body().innerHTML = url;
            render(html`${unsafeHTML(url)}`, body())
        }
        this.onLoadRss = (_rss) => {
            console.log("TO-DO!")
        }
        this.onEmpty = () => { }
        this.onRegister = () => {
            window.NtCategory.load(window.Category.getId())
        }
        this.onSpread = (_json) => { }
    }
}

function iframe(url: string) {
    return html`<iframe src=${url} class="iframe"></iframe>`
}


export class NtChannel {
    //@js-interface
    // Code: 30
    spread(): void {
        window.ipc.postMessage(JSON.stringify({ header: 30, body: "" }))
    }
    //@js-interface
    // Code: 31
    load(url: string): void {
        window.ipc.postMessage(JSON.stringify({
            header: 31, body: JSON.stringify({
                url: url,
            })
        }))
    }

    //@js-interface
    // Code: 32
    delete(id: number): void {
        window.ipc.postMessage(JSON.stringify({
            header: 32, body: JSON.stringify({
                id: id
            })
        }))
    }

    //@js-interface
    // Code: 33
    register(name: string, url: string, category: number, source: number): void {
        console.log("REGISTER!")
        window.ipc.postMessage(JSON.stringify({
            header: 33, body: JSON.stringify({
                name: name,
                url: url,
                category: category,
                source: source
            })
        }))
    }
}

export class Article {
    //@js-interface
    onSpread: (json: string) => void

    //@js-interface
    onSave: (json: string) => void

    //@js-interface
    onDelete: (json: string) => void

    //@js-interface
    onLoad: (json: string) => void

    constructor() {
        this.onDelete = () => { }
        this.onLoad = () => { }
        this.onSave = () => { }
        this.onSpread = () => { }
    }
}


export class NtArticle {
    //@js-interface
    // Code: 20
    spread(): void {
        window.ipc.postMessage(JSON.stringify({ header: 20, body: "" }))
    }

    //@js-interface
    // Code: 21
    save(url: string): void {
        window.ipc.postMessage(JSON.stringify({
            header: 21, body: JSON.stringify({
                url: url
            })
        }))
    }

    //@js-interface
    // Code: 22
    delete(id: number): void {
        window.ipc.postMessage(JSON.stringify({
            header: 22, body: JSON.stringify({
                id: id
            })
        }))
    }

    //@js-interface
    // Code: 23
    load(url: string): void {
        window.ipc.postMessage(JSON.stringify({
            header: 23, body: JSON.stringify({
                url: url
            })
        }))
    }
}
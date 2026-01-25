import type { PayloadCategory, Room, Rss, Source } from "./component/class"

interface Error {
    //will be called from kotlin
    onError: (message: string, type: number) => void
}

interface Scene {

    setup()
    getSupport(): Source[]
    onSetup(supported: Source[])
    switch(room: Room)
    current(): Room
}

interface Menu {
    open(): void
    close(): void
}

interface Category {
    changeId(id: number)
    getId(): number
    onSpread: (json: PayloadCategory[]) => void

    onLoad: (json: PayloadChannel[]) => void

    onDelete: () => void

    onEmpty: () => void

    onRegister: () => void
}

interface Article {
    onSpread: (json: string) => void

    onSave: (json: string) => void

    onDelete: (json: string) => void

    onLoad: (url: string) => void
}

interface Channel {
    onSpread: (json: string) => void

    // onLoad: (payload: ChannelLoad[], source: Source) => void
    onLoadRss: (rss: Rss) => void
    onLoadEmbed: (url: string) => void,
    onEmpty: () => void,
    onDelete: (json: string) => void

    onRegister: (json: string) => void

}

interface NtCategory {
    //@js-interface
    // Code: 00
    spread(): void
    //@js-interface
    // Code: 01
    load(id: number): void
    //@js-interface
    // Code: 02
    delete(id: number): void
    //@js-interface
    // Code: 03
    register(name: string): void

}

interface NtArticle {
    //@js-interface
    // Code: 10
    spread(): void

    //@js-interface
    // Code: 11
    save(url: string): void

    //@js-interface
    // Code: 12
    delete(id: number): void

    //@js-interface
    // Code: 13
    load(url: string): void

}

interface NtChannel {
    //@js-interface
    // Code: 20
    spread(): void
    //@js-interface
    // Code: 21
    load(id: number): void

    //@js-interface
    // Code: 22
    delete(id: number): void

    //@js-interface
    // Code: 23
    register(name: string, url: string, category: number, source: string): void

}

interface PostMessage {
    postMessage(message: string);
}

declare global {
    interface Window {
        Error: Error,
        Channel: Channel,
        Category: Category,
        Article: Article
        NtArticle: NtArticle,
        NtChannel: NtChannel,
        NtCategory: NtCategory
        Scene: Scene,
        Menu: Menu,
        ipc: PostMessage,
    }
}

export { }


import { html, render } from "lit";
import type { PayloadCategory } from "./class";
import { body } from "./islands";


export function open_category() {
    window.Category.onSpread = (categories: PayloadCategory[]) => {
        render(spread_cat(categories), body())
    }
    window.NtCategory.spread()
}

function spread_cat(spread: PayloadCategory[]) {
    return html`
        <div class="app">
            ${spread.map(item => html`
                <div class="card" @click = ${() =>
            window.NtCategory.load(item.id)}>
                    <div class="container">
                        <h4><b>${item.name}</b></h4>
                    </div>
                </div>
            `)}
        </div>
    `;
}


export type Channel = {
    name: string,
    url: string,
    source_type: number
}

export function open_channel(_category_id: number) {

}
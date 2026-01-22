import { html, render } from "lit";
import { floating_container } from "./islands";

export type identity = {
    id: number,
    name: string,
}

export function iframe(url: string) {
    return html`<iframe src=${url} class=""></iframe>`
}

export function menu_button_idle() {
    return html`
    <button class="menu-button" @click=${() => {
            render(menu_button_open(), floating_container())
        }}>
      ➕
    </button>
    `
}

export function menu_button_open() {
    return html`
    <button class="menu-button" @click=${() => {
            // logic too
        }}>
      <b>Ca</b>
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
    <button class="menu-button" @click=${() => {
            render(menu_button_idle(), floating_container())
        }}>
      ❌
    </button>
    `
}

export function channel(spread: identity[]) {
    return html`
        <div class="app">
            ${spread.map(item => html`
                <div class="card" @click = ${() => { }}>
                    <div class="container">
                        <h4><b>${item.name}</b></h4>
                    </div>
                </div>
            `)}
        </div>
    `;
}


// export function channel(spread: identity[]) {
//     return html`
//         ${spread.map(item =>
//         html`

//             <div class="card">
//                 <!-- <img src="img_avatar.png" alt="Avatar" style="width:100%"> -->
//                 <div class="container">
//                     <h4><b>${item.name}</b></h4>
//                     <p>${item.desc}</p>
//                 </div>
//             </div>
//             `
//     )}
//     `
// }
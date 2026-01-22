import { Article, Category, Channel, Menu, NtArticle, NtCategory, NtChannel, Scene } from './component/class.ts';
import './css/style.css';

function setup() {
  window.Category = new Category()
  window.Article = new Article()
  window.Channel = new Channel()
  window.NtArticle = new NtArticle()
  window.NtCategory = new NtCategory()
  window.NtChannel = new NtChannel()
  window.Scene = new Scene()
  window.Menu = new Menu()
  // window.Scene.setup()
}

setup()
window.Menu.close()
// open_category()

// render(menu_button_idle(), floating_container())
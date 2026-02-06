use std::{
    borrow::Cow,
    collections::HashMap,
    env::current_exe,
    marker::PhantomData,
    path::{Path, PathBuf},
    thread,
};

use readability_js::Readability;
use reqwest::blocking;
use rusqlite::{Connection, named_params, params};
use serde_json::{from_str, to_string};
use winit::{
    application::ApplicationHandler,
    event::WindowEvent,
    event_loop::{ActiveEventLoop, EventLoop, EventLoopProxy},
    platform::windows::IconExtWindows,
    window::{Icon, Window, WindowId},
};
use wry::{
    WebView, WebViewBuilder,
    dpi::{LogicalSize, PhysicalPosition, Size},
    http::{Request, Response},
};

pub enum UEvent {
    Js(Request<String>),
    Article(String),
}

use serde::{Deserialize, Serialize};

#[derive(Deserialize, Serialize, Debug)]
pub struct Category {
    pub id: i32,
    pub name: String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Channel {
    pub id: i32,
    pub name: String,
    pub url: String,
    pub source_type: String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct RegChannel {
    pub name: String,
    pub url: String,
    pub category: i32,
    pub source: i32,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Article {
    pub id: i32,
    pub url: String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Id {
    pub id: i32,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Source {
    pub id: i32,
    pub name: String,
}

#[derive(Deserialize, Serialize, Debug)]
#[serde(untagged)]
pub enum Data {
    Category(Category),
    Article(Article),
    Channel(Channel),
    Source(Source),
}

mod category {
    pub const SPREAD: usize = 10;
    pub const LOAD: usize = 11;
    pub const DELETE: usize = 12;
    pub const REGISTER: usize = 13;
}

mod article {
    pub const SPREAD: usize = 20;
    pub const SAVE: usize = 21;
    pub const DELETE: usize = 22;
    pub const LOAD: usize = 23;
}

mod channel {
    pub const SPREAD: usize = 30;
    pub const LOAD: usize = 31;
    pub const DELETE: usize = 32;
    pub const REGISTER: usize = 33;
}

mod app {
    pub const SETUP: usize = 100;
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Message {
    pub header: usize,
    pub body: String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct Name {
    pub name: String,
}

#[derive(Deserialize, Serialize, Debug)]
pub struct UrlStr {
    pub url: String,
}

pub struct Context {
    pub window: Window,
    pub webview: WebView,
}

#[derive(PartialEq, Eq, Hash)]
pub enum Url {
    Main,
    Extra(usize),
}

pub trait Protocol {
    fn head(&self) -> String;

    fn response(&self, url: &str, req: Request<Vec<u8>>) -> Response<Cow<'static, [u8]>>;
}

struct Proto {
    current_exe: PathBuf,
}

impl Default for Proto {
    fn default() -> Self {
        Self {
            current_exe: current_exe().unwrap(),
        }
    }
}

impl Protocol for Proto {
    fn head(&self) -> String {
        String::from("app")
    }
    fn response(&self, url: &str, req: Request<Vec<u8>>) -> Response<Cow<'static, [u8]>> {
        let path = match req.uri().path() {
            "/" => self.current_exe.join("index.html"),
            p => self.current_exe.join(&p[1..]),
        };

        // let mut res = Response::default();
        if !path.starts_with(&self.current_exe) {
            // res.map(|r|)
        }
        Response::default()
    }
}

pub struct Conn {
    bucket: Vec<Data>,
    conn: Connection,
}

pub struct Application<T: Protocol + Default + 'static> {
    pub urls: HashMap<Url, String>,
    pub conn: Connection,
    pub bucket: Vec<Data>,
    pub reader: Readability,
    pub client: blocking::Client,
    windows: HashMap<WindowId, Context>,
    proxy: EventLoopProxy<(WindowId, UEvent)>,
    _phantom: PhantomData<T>,
}

impl<T: Protocol + Default + 'static> Application<T> {
    pub fn new(
        main_url: String, //, conn: Conn,
        proxy: EventLoopProxy<(WindowId, UEvent)>,
        conn: Connection,
    ) -> Self {
        let mut urls = HashMap::new();
        // rusqlite::Connection::open("path")
        urls.insert(Url::Main, main_url);
        Self {
            urls,
            bucket: vec![],
            conn,
            reader: Readability::new().unwrap(),
            client: blocking::Client::new(),
            windows: HashMap::new(),
            proxy,
            _phantom: PhantomData,
        }
    }

    fn user_event_handler(&mut self, _event_loop: &ActiveEventLoop, event: (WindowId, UEvent)) {
        match event.1 {
            UEvent::Js(request) => {
                let message: Message = serde_json::from_str(&request.body()).unwrap();
                match message.header {
                    app::SETUP => {
                        let _ = self
                            .conn
                            .prepare("SELECT id, name FROM source_type")
                            .as_mut()
                            .map(|stmt| {
                                stmt.query_map([], |r| {
                                    Ok(Data::Source(Source {
                                        id: r.get(0).unwrap(),
                                        name: r.get(1).unwrap(),
                                    }))
                                })
                                .map(|rows| {
                                    for row in rows {
                                        self.bucket.push(row.unwrap());
                                    }
                                })
                            });
                        let _ = to_string(&self.bucket).map(|json| {
                            self.windows.get_mut(&event.0).map(|c| {
                                c.webview
                                    .evaluate_script(&format!("window.Scene.onSetup({})", json))
                            })
                        });
                        self.bucket.clear();
                    }
                    article::DELETE => {
                        "DELETE FROM saved_article WHERE id = ?1";
                    }
                    article::LOAD => {}
                    article::SAVE => {}
                    article::SPREAD => {
                        let sql = "SELECT id, name FROM saved_article";
                    }

                    category::DELETE => {
                        let id: Id = from_str(&message.body).unwrap();
                        let _ = self
                            .conn
                            .execute(
                                "DELETE FROM category WHERE id = :id",
                                named_params! {":id": id.id
                                },
                            )
                            .map(|_r| {
                                self.windows.get_mut(&event.0).map(|c| {
                                    c.webview.evaluate_script("window.Category.onDelete();")
                                });
                                // println!("affected: {}", r);
                            });
                    }
                    category::LOAD => {
                        // "SELECT ch.id, ch.name, ch.url_feed, st.source_type FROM channel AS ch JOIN source_type AS st ON ch.source_type = st.id WHERE ch.category = ?1";
                        let id: Id = from_str(&message.body).unwrap();
                        let _ = self
                            .conn
                            .prepare("SELECT ch.id, ch.name, ch.url_feed, st.name FROM channel AS ch JOIN source_type AS st ON ch.source_type = st.id WHERE ch.category = ?1")
                            .as_mut()
                            .map(|s| {
                                s.query_map([id.id], |r| {
                                    Ok(Data::Channel(Channel {
                                        id: r.get(0).unwrap(),
                                        name: r.get(1).unwrap(),
                                        url: r.get(2).unwrap(),
                                        source_type: r.get(3).unwrap()
                                    }))
                                }).map(|rows| {
                                    println!("ok!");
                                    for row in rows {
                                        self.bucket.push(row.unwrap());
                                    }
                                })
                            });
                        self.windows.get_mut(&event.0).map(|c| {
                            if self.bucket.is_empty() {
                                let _ = c.webview.evaluate_script("window.Category.onEmpty();");
                            } else {
                                let _ = to_string(&self.bucket).map(|json| {
                                    c.webview.evaluate_script(&format!(
                                        "window.Category.onLoad({})",
                                        json
                                    ))
                                });
                            }
                        });
                        self.bucket.clear();
                    }
                    category::REGISTER => {
                        let name: Name = from_str(&message.body).unwrap();
                        let _ = self
                            .conn
                            .execute(
                                "INSERT INTO category (name) VALUES (?1)",
                                params![&name.name],
                            )
                            .map(|_updated| {
                                self.windows.get_mut(&event.0).map(|c| {
                                    let _ =
                                        c.webview.evaluate_script("window.Category.onRegister()");
                                });
                                // println!("{} rows are updated", updated);
                            });
                    }
                    category::SPREAD => {
                        let _ = self
                            .conn
                            .prepare("SELECT id, name FROM category")
                            .as_mut()
                            .map(|stmt| {
                                let _ = stmt
                                    .query_map([], |rows| {
                                        Ok(Category {
                                            id: rows.get(0).unwrap(),
                                            name: rows.get(1).unwrap(),
                                        })
                                    })
                                    .map(|rows| {
                                        for row in rows {
                                            let _ = row.map(|c| {
                                                self.bucket.push(Data::Category(c));
                                            });
                                        }
                                        let _ = serde_json::to_string(&self.bucket).map(|json| {
                                            self.windows.get_mut(&event.0).map(|c| {
                                                let _ = c.webview.evaluate_script(&format!(
                                                    "window.Category.onSpread({});",
                                                    json
                                                ));
                                                // println!("Sent to JS!")
                                            });
                                        });
                                    });
                            });
                        self.bucket.clear();
                    }

                    channel::DELETE => {
                        let id: Id = from_str(&message.body).unwrap();
                        let _ = self
                            .conn
                            .execute(
                                "DELETE FROM channel WHERE id = :id",
                                named_params! {
                                    ":id": id.id
                                },
                            )
                            .map(|_| {
                                self.windows.get_mut(&event.0).map(|c| {
                                    c.webview.evaluate_script("window.Channel.onDelete();")
                                })
                            });
                    }
                    channel::LOAD => {
                        let url: UrlStr = from_str(&message.body).unwrap();
                        let proxy = self.proxy.clone();
                        thread::spawn(move || {
                            blocking::get(url.url).map(|r| {
                                r.text()
                                    .map(|s| proxy.send_event((event.0, UEvent::Article(s))))
                            })
                        });
                    }
                    channel::REGISTER => {
                        let reg: RegChannel = from_str(&message.body).unwrap();
                        let _ = self.conn.execute("INSERT INTO channel (name, category, url_feed, source_type) VALUES (?1, ?2, ?3, ?4)", 
                        params![&reg.name, &reg.category, &reg.url, &reg.source]).map(|_|{
                            self.windows.get_mut(&event.0).map(|c| {
                                c.webview.evaluate_script("window.Channel.onRegister();")
                            })
                        });
                    }
                    channel::SPREAD => {
                        let sql = "SELECT name, url_feed, source_type FROM channel";
                    }
                    _ => (),
                }
            }
            UEvent::Article(article) => {
                let _ = self.reader.parse(&article).map(|ar| {
                    // dbg!(&ar);
                    self.windows.get_mut(&event.0).map(|c| {
                        // println!("sent!");
                        c.webview.evaluate_script(&format!(
                            "window.Channel.onLoadEmbed(`{}`);",
                            ar.content
                        ))
                    })
                });

                // self.windows.get_mut(&event.0).map(|c| {
                //     // println!("sent!");
                //     c.webview
                //         .evaluate_script(&format!("window.Channel.onLoadEmbed(`{}`);", article));
                // });
            }
        }
    }

    fn create_context(&mut self, event_loop: &ActiveEventLoop, url: Url) {
        let mut attr = Window::default_attributes();
        attr = attr.with_decorations(false);
        attr = attr.with_inner_size(Size::Logical(LogicalSize::new(360.0, 600.0)));
        attr.resizable = true;
        attr.window_icon = Some(
            Icon::from_path(Path::new("D:\\project\\rust\\webview\\android.ico"), None).unwrap(),
        );
        let window = event_loop.create_window(attr).unwrap();
        window.set_outer_position(PhysicalPosition::new(100, 100));
        let id = window.id();
        let proxy = self.proxy.clone();
        let protocol = T::default();

        let webview = WebViewBuilder::new()
            .with_url(self.urls.get(&url).unwrap())
            .with_ipc_handler(move |m: wry::http::Request<String>| {
                let _ = proxy.send_event((id, UEvent::Js(m)));
            })
            .with_navigation_handler(|s| match s.as_str() {
                "http://localhost:5173/" => true,
                _ => false,
            })
            .with_custom_protocol(protocol.head(), move |url, req| protocol.response(url, req))
            .build(&window)
            .unwrap();
        self.windows.insert(id, Context { window, webview });
    }
}

impl<T: Protocol + Default> ApplicationHandler<(WindowId, UEvent)> for Application<T> {
    fn resumed(&mut self, event_loop: &ActiveEventLoop) {
        self.create_context(event_loop, Url::Main);
    }

    fn window_event(
        &mut self,
        event_loop: &ActiveEventLoop,
        window_id: WindowId,
        event: WindowEvent,
    ) {
        match event {
            WindowEvent::CloseRequested => {
                self.windows.remove(&window_id);
            }
            _ => (),
        }
    }

    fn user_event(&mut self, event_loop: &ActiveEventLoop, event: (WindowId, UEvent)) {
        self.user_event_handler(event_loop, event);
    }
}

fn main() {
    let event_loop = EventLoop::with_user_event().build().unwrap();

    let proxy = event_loop.create_proxy();

    let mut app: Application<Proto> = Application::new(
        "http://localhost:5173/".to_string(),
        proxy,
        Connection::open("D:/project/rust/webview/package.db").unwrap(),
    );
    // app.conn = Some();
    event_loop.run_app(&mut app).unwrap();
}

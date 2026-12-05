// Servidor propio con la misma API que el Rust Playground: POST /execute.
// Recibe { "code": "..." }, compila con rustc, ejecuta con límites y
// responde { "success", "exitDetail", "stdout", "stderr" }.

use serde::{Deserialize, Serialize};
use std::fs;
use std::io::Read;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicU64, Ordering};
use std::thread;
use tiny_http::{Header, Method, Request, Response, Server};

const SEGUNDOS_COMPILAR: &str = "20";
const SEGUNDOS_EJECUTAR: &str = "5";
const MEMORIA_PROGRAMA: &str = "536870912"; // 512 MB
const TOPE_SALIDA: u64 = 1_000_000; // bytes de stdout y de stderr

#[derive(Deserialize)]
struct Pedido {
    code: String,
}

#[derive(Serialize)]
struct Respuesta {
    success: bool,
    #[serde(rename = "exitDetail")]
    exit_detail: String,
    stdout: String,
    stderr: String,
}

static CONTADOR: AtomicU64 = AtomicU64::new(0);

fn main() {
    let servidor = Server::http("0.0.0.0:8080").expect("no se pudo abrir el puerto 8080");
    println!("Escuchando en el puerto 8080");
    for pedido in servidor.incoming_requests() {
        // Cada pedido en su propio hilo, para atender a varios a la vez.
        thread::spawn(move || atender(pedido));
    }
}

fn atender(mut pedido: Request) {
    let respuesta = match (pedido.method(), pedido.url()) {
        (Method::Options, _) => Response::from_string(""),
        (Method::Post, "/execute") => {
            let mut cuerpo = String::new();
            let _ = pedido.as_reader().take(1_000_000).read_to_string(&mut cuerpo);
            match serde_json::from_str::<Pedido>(&cuerpo) {
                Ok(datos) => json(&compilar_y_correr(&datos.code)),
                Err(e) => Response::from_string(format!("JSON inválido: {e}")).with_status_code(400),
            }
        }
        _ => Response::from_string("Use POST /execute").with_status_code(404),
    };
    let _ = pedido.respond(con_cors(respuesta));
}

fn json(respuesta: &Respuesta) -> Response<std::io::Cursor<Vec<u8>>> {
    let texto = serde_json::to_string(respuesta).unwrap();
    Response::from_string(texto).with_header(encabezado("Content-Type", "application/json"))
}

// La página corre en otro origen, así que hay que permitirlo (CORS).
fn con_cors<R: Read>(respuesta: Response<R>) -> Response<R> {
    respuesta
        .with_header(encabezado("Access-Control-Allow-Origin", "*"))
        .with_header(encabezado("Access-Control-Allow-Methods", "POST, OPTIONS"))
        .with_header(encabezado("Access-Control-Allow-Headers", "Content-Type"))
}

fn encabezado(nombre: &str, valor: &str) -> Header {
    Header::from_bytes(nombre, valor).unwrap()
}

fn compilar_y_correr(codigo: &str) -> Respuesta {
    let numero = CONTADOR.fetch_add(1, Ordering::Relaxed);
    let carpeta = format!("/tmp/trabajo-{numero}");
    fs::create_dir_all(format!("{carpeta}/src")).unwrap();
    fs::write(format!("{carpeta}/src/main.rs"), codigo).unwrap();

    let respuesta = match compilar(&carpeta) {
        Ok(avisos) => correr(&carpeta, avisos),
        Err(fallo) => fallo,
    };
    let _ = fs::remove_dir_all(&carpeta);
    respuesta
}

// Si compila, devuelve los avisos del compilador; si no, la respuesta con el error.
fn compilar(carpeta: &str) -> Result<String, Respuesta> {
    let salida = Command::new("timeout")
        .args([SEGUNDOS_COMPILAR, "rustc", "--edition", "2021", "-C", "debuginfo=0"])
        .args(["-o", "programa", "src/main.rs"])
        .current_dir(carpeta)
        .output()
        .unwrap();
    let mensajes = String::from_utf8_lossy(&salida.stderr).to_string();
    if salida.status.success() {
        return Ok(mensajes);
    }
    Err(Respuesta {
        success: false,
        exit_detail: format!("Exited with status {}", salida.status.code().unwrap_or(-1)),
        stdout: String::new(),
        stderr: mensajes,
    })
}

fn correr(carpeta: &str, avisos: String) -> Respuesta {
    let mut hijo = Command::new("timeout")
        .args([SEGUNDOS_EJECUTAR, "prlimit", &format!("--as={MEMORIA_PROGRAMA}"), "./programa"])
        .current_dir(carpeta)
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        .spawn()
        .unwrap();

    // Se lee con tope; si el programa sigue escribiendo, el pipe se cierra y termina.
    let stdout = leer_con_tope(hijo.stdout.take().unwrap());
    let stderr = leer_con_tope(hijo.stderr.take().unwrap());
    let stdout = stdout.join().unwrap();
    let stderr = stderr.join().unwrap();
    let estado = hijo.wait().unwrap();

    let detalle = match estado.code() {
        Some(124) => format!("Se acabó el tiempo ({SEGUNDOS_EJECUTAR} s) y se detuvo el programa"),
        Some(codigo) => format!("Exited with status {codigo}"),
        None => "El programa terminó por una señal".to_string(),
    };
    // Como el Playground: primero los avisos del compilador y luego el stderr del programa.
    let mut mensajes = avisos + &stderr;
    if !estado.success() {
        mensajes += &format!("\n{detalle}\n");
    }
    Respuesta {
        success: estado.success(),
        exit_detail: detalle,
        stdout,
        stderr: mensajes,
    }
}

fn leer_con_tope<R: Read + Send + 'static>(fuente: R) -> thread::JoinHandle<String> {
    thread::spawn(move || {
        let mut bytes = Vec::new();
        let _ = fuente.take(TOPE_SALIDA).read_to_end(&mut bytes);
        String::from_utf8_lossy(&bytes).to_string()
    })
}

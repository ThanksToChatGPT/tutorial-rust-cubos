export default {
  titulo: "Introducción",

  teoria: [
    {
      tipo: "portada",
      titulo: "Rust en un mundo de cubos",
      subtitulo: "Tutorial de programación concurrente",
      detalles: ["Lenguajes de Programación, Universidad Nacional de Colombia, 2026-2"],
      integrantes: ["Integrantes: (pendiente)"],
    },
    {
      tipo: "linea-tiempo",
      titulo: "C, C++ y Rust en el tiempo",
      desde: 1970,
      hasta: 2026,
      lenguajes: [
        {
          nombre: "C",
          color: "#8a9bb4",
          hitos: [
            [1972, "Dennis Ritchie lo crea en Bell Labs para escribir Unix"],
            [1989, "Primer estándar, ANSI C"],
            [2011, "C11 agrega hilos a la librería estándar"],
            [2024, "Sale C23"],
          ],
        },
        {
          nombre: "C++",
          color: "#5b8def",
          hitos: [
            [1979, "Bjarne Stroustrup empieza \"C con clases\""],
            [1985, "Primera versión pública"],
            [1998, "Primer estándar ISO"],
            [2011, "C++11 trae std::thread y un modelo de memoria para hilos"],
            [2020, "Sale C++20"],
          ],
        },
        {
          nombre: "Rust",
          color: "#e8743b",
          hitos: [
            [2006, "Graydon Hoare lo empieza como proyecto personal"],
            [2009, "Mozilla empieza a patrocinarlo"],
            [2015, "Rust 1.0, el 15 de mayo"],
            [2021, "Nace la Rust Foundation"],
            [2022, "Linux 6.1 acepta código en Rust"],
            [2025, "Edición 2024 y deja de ser experimental en Linux"],
          ],
        },
      ],
    },
    {
      tipo: "tarjetas",
      titulo: "¿Por qué Rust?",
      entrada: "C y C++ son rápidos, pero dejan que el programador se equivoque con la memoria. Rust busca la misma velocidad sin esos errores.",
      columnas: 2,
      tarjetas: [
        {
          titulo: "Tan rápido como C y C++",
          texto: "Compila a código de máquina y no tiene recolector de basura, así que no hay pausas para limpiar memoria mientras el programa corre.",
        },
        {
          titulo: "Seguro con la memoria",
          texto: "Microsoft y el equipo de Chrome contaron que cerca del 70 % de sus fallas de seguridad graves venían de errores de memoria. En Rust la mayoría de esos errores no compilan.",
        },
        {
          titulo: "Hilos sin miedo",
          texto: "Si dos hilos pueden tocar el mismo dato sin protección, el compilador lo rechaza. El error se ve al compilar y no en producción.",
        },
        {
          titulo: "Lo quieren quienes lo usan",
          texto: "En la encuesta de Stack Overflow de 2025 fue otra vez el lenguaje más admirado: el 72 % de quienes lo usan quieren seguir usándolo.",
        },
      ],
    },
    {
      tipo: "tarjetas",
      titulo: "¿Dónde se usa hoy?",
      columnas: 3,
      tarjetas: [
        {
          titulo: "Sistemas operativos",
          texto: "Linux acepta código en Rust desde la versión 6.1. Android escribe en Rust sus partes nuevas: en 2025 los errores de memoria bajaron a menos del 20 % de sus vulnerabilidades.",
        },
        {
          titulo: "La nube",
          texto: "AWS corre Lambda sobre Firecracker, sus máquinas virtuales livianas. Cloudflare atiende su tráfico con Pingora. Discord pasó a Rust servicios que antes tenía en Go.",
        },
        {
          titulo: "Navegadores",
          texto: "Firefox calcula los estilos CSS con Stylo, un motor en Rust que reparte el trabajo entre los núcleos del procesador.",
        },
        {
          titulo: "Herramientas para programar",
          texto: "uv y Ruff, para Python; el editor Zed; Deno, para JavaScript. Se volvieron populares por lo rápidas.",
        },
        {
          titulo: "Videojuegos",
          texto: "Bevy es un motor de juegos hecho en Rust. Al final del tutorial vemos Horizon, un juego de cubos reescrito en Rust.",
        },
        {
          titulo: "Cosas pequeñas",
          texto: "Como no necesita recolector de basura ni sistema operativo, también corre en microcontroladores y en WebAssembly dentro del navegador.",
        },
      ],
    },
    {
      tipo: "tarjetas",
      titulo: "Cómo es el lenguaje",
      columnas: 3,
      tarjetas: [
        {
          titulo: "Concurrente",
          destacada: true,
          texto: `
            <p>Es el tema de este tutorial. Rust trae hilos del sistema operativo, canales para pasar mensajes, <code>Arc</code> y <code>Mutex</code> para compartir datos, y <code>async</code> para miles de tareas a la vez.</p>
            <p>Los tipos <code>Send</code> y <code>Sync</code> le dicen al compilador qué se puede mandar o compartir entre hilos. Por eso una condición de carrera sobre datos no compila.</p>`,
        },
        {
          titulo: "Compilado",
          texto: "<code>rustc</code> traduce el programa a código de máquina antes de correrlo, con LLVM por debajo. Sale un ejecutable que no necesita intérprete ni máquina virtual.",
        },
        {
          titulo: "Tipado estático y fuerte",
          texto: "Cada valor tiene un tipo fijo que se revisa al compilar. Casi nunca hay que escribirlo, porque el compilador lo deduce.",
        },
        {
          titulo: "Multiparadigma",
          texto: "Imperativo, funcional (closures, iteradores) y genérico con traits. Tiene métodos, pero no herencia.",
        },
        {
          titulo: "Sin recolector de basura",
          texto: "Cada valor tiene un dueño y se libera cuando el dueño sale de su bloque. Nadie puede usar memoria ya liberada.",
        },
        {
          titulo: "Abstracciones sin costo",
          texto: "Iteradores, genéricos y closures quedan tan rápidos como el ciclo escrito a mano.",
        },
        {
          titulo: "Expresivo",
          texto: "Enums con datos, <code>match</code> que obliga a cubrir todos los casos y errores con <code>Result</code> en vez de excepciones.",
        },
      ],
    },
  ],
};

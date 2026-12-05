# 1. Compilar el servidor.
FROM rust:1-slim AS construir
WORKDIR /servidor
COPY Cargo.toml .
COPY src ./src
RUN cargo build --release

# 2. Imagen final: rustc para compilar el código de los estudiantes y el servidor.
FROM rust:1-slim
RUN useradd --create-home tutorial
COPY --from=construir /servidor/target/release/servidor /usr/local/bin/servidor
USER tutorial
WORKDIR /home/tutorial
EXPOSE 8080
CMD ["servidor"]

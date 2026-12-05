"""Genera las texturas pixeladas de 16 x 16 y la piel del personaje.

Uso:  python herramientas/generar_texturas.py
Escribe en sitio/texturas/ y sitio/personaje/. Si el grupo quiere otras
texturas, basta con reemplazar los PNG con los mismos nombres.
"""
import random
from pathlib import Path
from PIL import Image

SITIO = Path(__file__).resolve().parent.parent / "sitio"
TAM = 16


def ruido(paleta, semilla):
    """Cada pixel toma un color al azar de la paleta."""
    azar = random.Random(semilla)
    img = Image.new("RGBA", (TAM, TAM))
    for y in range(TAM):
        for x in range(TAM):
            img.putpixel((x, y), azar.choice(paleta))
    return img


def tierra(semilla=1):
    return ruido([(134, 96, 67, 255), (121, 85, 58, 255), (150, 108, 74, 255), (104, 74, 50, 255)], semilla)


def pasto_arriba():
    return ruido([(95, 159, 53, 255), (106, 170, 64, 255), (84, 145, 46, 255), (117, 181, 72, 255)], 2)


def pasto_lado():
    img = tierra(3)
    azar = random.Random(4)
    verdes = [(95, 159, 53, 255), (106, 170, 64, 255), (84, 145, 46, 255)]
    for x in range(TAM):
        alto = azar.choice([3, 3, 4, 5])  # el pasto cuelga un poco por el borde
        for y in range(alto):
            img.putpixel((x, y), azar.choice(verdes))
    return img


def piedra():
    return ruido([(125, 125, 125, 255), (115, 115, 115, 255), (136, 136, 136, 255), (104, 104, 104, 255)], 5)


def arena():
    return ruido([(219, 207, 163, 255), (210, 197, 152, 255), (227, 216, 175, 255)], 6)


def agua():
    img = ruido([(46, 92, 196, 180), (54, 104, 210, 180), (40, 82, 180, 180)], 7)
    for x in range(0, TAM, 4):  # pequeñas olas claras
        img.putpixel((x, (x * 3) % TAM), (120, 160, 235, 200))
    return img


def lava():
    img = ruido([(207, 92, 20, 255), (230, 120, 25, 255), (190, 60, 15, 255)], 8)
    azar = random.Random(9)
    for _ in range(14):
        img.putpixel((azar.randrange(TAM), azar.randrange(TAM)), (255, 200, 60, 255))
    return img


def madera_lado():
    img = Image.new("RGBA", (TAM, TAM))
    azar = random.Random(10)
    for x in range(TAM):
        base = (102, 76, 46, 255) if x % 4 else (80, 58, 34, 255)  # vetas verticales
        for y in range(TAM):
            img.putpixel((x, y), base if azar.random() > 0.15 else (92, 68, 40, 255))
    return img


def madera_arriba():
    img = Image.new("RGBA", (TAM, TAM))
    for y in range(TAM):
        for x in range(TAM):
            anillo = int(max(abs(x - 7.5), abs(y - 7.5))) % 3  # anillos cuadrados
            color = [(176, 142, 90, 255), (156, 124, 76, 255), (140, 110, 66, 255)][anillo]
            if x in (0, 15) or y in (0, 15):
                color = (102, 76, 46, 255)  # corteza
            img.putpixel((x, y), color)
    return img


def hojas():
    img = ruido([(56, 118, 40, 255), (48, 104, 34, 255), (66, 132, 48, 255)], 11)
    azar = random.Random(12)
    for _ in range(30):  # huecos que dejan ver a través
        img.putpixel((azar.randrange(TAM), azar.randrange(TAM)), (0, 0, 0, 0))
    return img


def vidrio():
    img = Image.new("RGBA", (TAM, TAM), (0, 0, 0, 0))
    for i in range(TAM):
        for borde in ((i, 0), (i, 15), (0, i), (15, i)):
            img.putpixel(borde, (220, 240, 245, 255))
    for i in range(3, 7):  # un brillo diagonal
        img.putpixel((i, i - 1), (255, 255, 255, 200))
    return img


def ladrillo():
    img = Image.new("RGBA", (TAM, TAM))
    azar = random.Random(13)
    for y in range(TAM):
        for x in range(TAM):
            desfase = 4 if (y // 4) % 2 else 0
            junta = y % 4 == 3 or (x + desfase) % 8 == 7
            if junta:
                color = (190, 180, 170, 255)
            else:
                color = azar.choice([(150, 70, 55, 255), (140, 62, 48, 255), (160, 78, 60, 255)])
            img.putpixel((x, y), color)
    return img


def oro():
    img = ruido([(242, 200, 50, 255), (250, 215, 70, 255), (225, 180, 40, 255)], 14)
    for i in range(TAM):
        img.putpixel((i, 0), (255, 240, 140, 255))
        img.putpixel((0, i), (255, 240, 140, 255))
        img.putpixel((i, 15), (190, 140, 30, 255))
        img.putpixel((15, i), (190, 140, 30, 255))
    return img


def nieve():
    return ruido([(240, 246, 250, 255), (230, 238, 245, 255), (250, 252, 255, 255)], 15)


TEXTURAS = {
    "pasto_arriba": pasto_arriba,
    "pasto_lado": pasto_lado,
    "tierra": tierra,
    "piedra": piedra,
    "arena": arena,
    "agua": agua,
    "lava": lava,
    "madera_lado": madera_lado,
    "madera_arriba": madera_arriba,
    "hojas": hojas,
    "vidrio": vidrio,
    "ladrillo": ladrillo,
    "oro": oro,
    "nieve": nieve,
}


# --- Personaje: una imagen de 16 x 16 por parte del cuerpo ---

PIEL = (224, 172, 130, 255)
PELO = (60, 40, 25, 255)
CAMISA = (40, 120, 170, 255)
PANTALON = (50, 50, 90, 255)


def cara():
    img = Image.new("RGBA", (TAM, TAM), PIEL)
    for x in range(TAM):
        for y in range(4):
            img.putpixel((x, y), PELO)
    for x, y in [(4, 7), (5, 7), (10, 7), (11, 7)]:
        img.putpixel((x, y), (255, 255, 255, 255))
    for x, y in [(5, 7), (10, 7)]:
        img.putpixel((x, y), (40, 60, 140, 255))  # pupilas
    for x in range(6, 10):
        img.putpixel((x, 11), (150, 90, 70, 255))  # boca
    return img


def cabeza():
    img = Image.new("RGBA", (TAM, TAM), PIEL)
    for x in range(TAM):
        for y in range(5):
            img.putpixel((x, y), PELO)
    return img


def liso(color, semilla):
    r, g, b, a = color
    return ruido([color, (r - 12, g - 12, b - 12, a), (r + 10, g + 10, b + 10, a)], semilla)


def brazo():
    img = liso(CAMISA, 20)
    for y in range(8, TAM):  # la mano y el antebrazo descubiertos
        for x in range(TAM):
            img.putpixel((x, y), PIEL)
    return img


PERSONAJE = {
    "cara": cara,
    "cabeza": cabeza,
    "torso": lambda: liso(CAMISA, 21),
    "brazo": brazo,
    "pierna": lambda: liso(PANTALON, 22),
}


def guardar(carpeta, generadores):
    carpeta.mkdir(parents=True, exist_ok=True)
    for nombre, generar in generadores.items():
        generar().save(carpeta / f"{nombre}.png")
        print("escrito", carpeta.name + "/" + nombre + ".png")


if __name__ == "__main__":
    guardar(SITIO / "texturas", TEXTURAS)
    guardar(SITIO / "personaje", PERSONAJE)

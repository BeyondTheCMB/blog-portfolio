# BeyondTheCMB

La web nueva de [beyondthecmb.com](https://beyondthecmb.com/): blog de divulgación científica y portfolio.

Son archivos normales de HTML, CSS, JavaScript y un poco de PHP. No hay nada que instalar ni compilar: Hostinger copia la carpeta `web/` tal cual.

## Qué hay en cada sitio

| Dónde | Qué es |
| --- | --- |
| `web/index.php` | Página principal. Las publicaciones salen solas |
| `web/admin/` | El editor |
| `web/lib/` | Leer los artículos y la contraseña del editor |
| `web/articulos/` | Artículos con los que se estrena el editor |
| `web/pdf/` | Los PDF que se descargan desde los artículos |
| `web/articulo.php` y `web/partes/pagina-articulo.php` | Página de artículo |
| `web/listado.php` | Páginas de Cuántica, Ciencia cotidiana, Cosmos, Vídeos y Artículos. Se rellenan solas; sus textos están en `LISTADOS`, en `web/lib/contenido.php` |
| `web/quien-soy.php` y `web/sobre-mi.php` | «Quién soy», la versión breve, y «Sobre mí», la larga. Sus textos están ahí mismo; los del traductor («Ponme a prueba») salen de las ideas de cada artículo. La lente de las cabeceras está en `js/agujero.js` |
| `web/partes/` | Lo que se repite: barra con el menú (`barra.php`), pie y las tres secciones (`empezar.php`) |
| `web/piezas/` | Dibujos hechos a medida para un artículo |
| `web/css/estilo.css` | Aspecto. Los colores, las letras y los márgenes están al principio |
| `web/css/articulo.css` | Aspecto de las páginas de artículo |
| `web/js/` | Animaciones: `cabecera.js` (círculo del banner), `plasma.js` (sus partículas) y `escalas.js` (ondas, taza y galaxia, y los fondos de los artículos). `articulo.js` carga el vídeo y abre el bizcocho |
| `web/img/` y `web/fuentes/` | Imágenes y tipografías |
| `web/404.php` | Página de error |
| `web/.htaccess` | Ajustes del servidor: error 404, caché y que Google no muestre las pruebas |

## Escribir un artículo

En `/admin` está el editor: se escribe sobre la propia página, se suben las imágenes y se guarda como borrador o se publica. Los borradores solo los ve quien ha entrado.

### Dónde se guarda

En la carpeta `datos-web/`, al lado de la carpeta de la web y no dentro, porque Hostinger borra de la web lo que no está en GitHub. Ahí están los artículos, las imágenes subidas, la contraseña (cifrada) y la papelera.

- **El diseño** está en GitHub. **Los artículos**, en el servidor. Lo que se escribe en `/admin` no aparece en GitHub.
- La primera vez que se entra, el editor copia los artículos de `web/articulos/`. Desde ese momento manda `datos-web/`, y cambiar los de `web/articulos/` no hace nada.
- La excepción son las fichas «En WordPress», las que aún no tienen texto: si su artículo ya está adaptado en `web/articulos/`, la lista de `/admin` ofrece traerlo con un botón. Lo que ya tenga texto no se toca nunca.
- «Descargar una copia de todo» baja un zip con los artículos y las imágenes. Para llevarlos a otra web, se estrena allí el editor y se copia el contenido del zip en su `datos-web/`.
- Si se olvida la contraseña: borrar `datos-web/clave.php` desde Hostinger y volver a entrar en `/admin` con el código de instalación.

### Cómo es un artículo por dentro

El editor lo hace solo; esto sirve por si hay que tocar un archivo a mano.

Datos de arriba:

| Dato | Qué es |
| --- | --- |
| `título` y `subtítulo` | El subtítulo puede quedar vacío |
| `entradilla` | Una o dos frases junto a la imagen |
| `descripción corta` y `descripción larga` | Las frases de la tarjeta. La larga sale cuando es la última publicación |
| `idea sin traducir` e `idea fuerza de la metáfora` | Las dos caras del traductor de «Quién soy», como `Título: explicación`, con negrita, cursiva, superíndice y subíndice si hace falta. La entrada sale allí si tiene las dos |
| `tipo` | `Vídeo` o `Artículo`. Cualquier otra cosa cuenta como artículo |
| `sección` | Cuántica, Ciencia cotidiana o Cosmos: decide el color de la cabecera |
| `fecha` | Año-mes-día: `2026-12-28` |
| `imagen` | Nombre del archivo en `web/img/` |
| `vídeo` | Dirección de YouTube. Si está vacío, sale solo la imagen |
| `borde` | `blanco` para poner el borde blanco a una miniatura que no lo trae en la propia imagen |
| `oscuridad` | Capa negra sobre el fondo de la cabecera, de 0 a 80. Si falta, la normal: `OSCURIDAD` en `web/lib/contenido.php` |
| `estado` | `borrador` para que solo se vea desde `/admin` |

Para el texto:

| Escribes | Sale |
| --- | --- |
| `## Título` y `### Título` | Título de sección y título más pequeño |
| `**negrita**`, `*cursiva*` | **negrita**, *cursiva* |
| `[texto](https://...)` | Un enlace |
| `![pie de foto](foto.jpg)` | Imagen centrada |
| `![pie de foto](foto.jpg){derecha}` | Imagen a un lado, también `{izquierda}` |
| `- punto` o `1. punto` | Lista |
| `> frase` | Frase destacada |
| Una dirección de YouTube sola en una línea | El vídeo |
| `[palabras]{literata, grande}` | Fuente (`instrument`, `unbounded`, `literata`, `jetbrains`, `caveat`), tamaño (`pequeño`, `grande`, `enorme`), `subrayado`, `arriba` o `abajo` |
| `{ancho: 20-70; interlineado: 2; alinear: centro}` | En la línea de antes de un párrafo o imagen: dónde empieza y acaba (en %), interlineado y alineación (`centro`, `derecha`, `justificado`) |
| `{maqueta}` … `{fin}` | Cuadros colocados en una rejilla de 40 columnas. Dentro, cada cuadro empieza con `{caja: x y ancho alto}` y su texto debajo, o es un `{marco: x y ancho alto; imagen: foto.jpg}`. Opciones, separadas por `;`: `fondo` (`oscuro`, `lila`, `azul`, `claro`, `linea`, `premio`, y en este `logo: x y ancho` y `texto: x y ancho`, en tanto por ciento del ancho del cuadro), `vertical` (`centro`, `abajo`), `capa`, y en los marcos `forma` (`redonda`, `circulo`), `ajuste: entera`, `foco: 50 20` o `video`. También hay `{forma: x y ancho alto; tipo: flecha; color: #8466ff}`: los tipos están en `FORMAS`, en `web/lib/contenido.php`, y sus opciones son `grosor` (`fino`, `grueso`), `trazo` (`rayas`, `puntos`), `relleno: no`, `opacidad` (`media`, `baja`), `giro` (en grados) y `hacia` (`so`, `ne`, `no`) para las líneas. En el móvil van en columna, en el orden del archivo, y de las formas solo salen las líneas horizontales |
| `[pieza: receta-universo]` | Un dibujo a medida de `web/piezas/`. Hay tres experimentos interactivos: `doble-rendija`, `agua-que-hierve` y `luz-del-pasado`. Y los del artículo de la regla de Hund: `leyenda-autobus`, `orden-pisos`, `autobus-hund`, `autobus-pauli`, `sienta-electrones` y `autobus-atomico`. Dentro de una `{caja}` se quedan a la vista mientras se lee el texto de al lado |

Los archivos que solo tienen los datos de arriba son artículos que siguen en WordPress: salen en «Sigue explorando» y enlazan allí. Al añadirles el texto pasan a verse aquí.

Una versión nueva de un artículo ya publicado se puede enseñar antes de cambiarlo: se guarda con el mismo nombre en `web/propuestas/` y se ve en `/NOMBRE/?version=nueva`. No sale en ningún listado. Si lleva `publicar: sí` arriba, sustituye al texto publicado la próxima vez que alguien abra el artículo, una sola vez, y la versión anterior queda en `datos-web/papelera`.

## Pruebas y producción

| Rama | Dirección | Para qué |
| --- | --- | --- |
| `claude/project-thread-lwfvut` | dev.beyondthecmb.com | Ver los cambios antes de publicarlos |
| `main` (todavía no existe) | beyondthecmb.com | La web que verá todo el mundo |

1. Los cambios entran primero en `claude/project-thread-lwfvut`, y Hostinger actualiza la web de pruebas.
2. Cuando están bien, se pasan de `claude/project-thread-lwfvut` a `main` con un pull request, y Hostinger actualiza la web pública.

> **Importante:** hasta que la web nueva tenga todas las páginas, beyondthecmb.com sigue siendo el WordPress. No conectes `main` a su carpeta `public_html` antes de tiempo: Hostinger borra de la carpeta lo que no esté en el repositorio, y eso incluye el WordPress. Antes de ese día hay que hacer una copia de seguridad.

## Configuración en Hostinger

Las pruebas y la producción son dos webs distintas dentro de Hostinger, para que una no pueda borrar la otra. En cada una, en **Avanzado → GIT**:

| Ajuste | Pruebas | Producción (más adelante) |
| --- | --- | --- |
| Repositorio | `blog-portfolio` | `blog-portfolio` |
| Rama | `claude/project-thread-lwfvut` | `main` |
| Carpeta de origen | `web` | `web` |
| Carpeta de destino | la de dev.beyondthecmb.com | la de beyondthecmb.com |

## Ver la web en tu ordenador

Con PHP instalado, desde la carpeta del repositorio:

```
php -S localhost:8000 -t web
```

La portada está en http://localhost:8000 y los artículos en http://localhost:8000/articulo.php?a=NOMBRE.

## De momento

Portfolio, EN, Contacto y «¿tú quién eres?» llevan a la web actual en WordPress, porque esas páginas todavía no están aquí.

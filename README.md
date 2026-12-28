# BeyondTheCMB

La web nueva de [beyondthecmb.com](https://beyondthecmb.com/): blog de divulgación científica y portfolio.

Son archivos normales de HTML, CSS, JavaScript y un poco de PHP. No hay nada que instalar ni compilar: Hostinger copia la carpeta `web/` tal cual.

## Qué hay en cada sitio

| Dónde | Qué es |
| --- | --- |
| `web/index.html` | Página principal: textos, enlaces y publicaciones |
| `web/articulos/` | Los artículos: un archivo de texto por cada uno |
| `web/articulo.php` | Plantilla que da diseño a todos los artículos |
| `web/partes/` | Barra y pie de los artículos. La portada tiene su propia copia en `index.html` |
| `web/piezas/` | Dibujos hechos a medida para un artículo |
| `web/css/estilo.css` | Aspecto. Los colores, las letras y los márgenes están al principio |
| `web/css/articulo.css` | Aspecto de las páginas de artículo |
| `web/js/` | Animaciones: `cabecera.js` (círculo del banner), `plasma.js` (sus partículas) y `escalas.js` (ondas, taza y galaxia). `articulo.js` carga el vídeo y abre el bizcocho |
| `web/img/` y `web/fuentes/` | Imágenes y tipografías |
| `web/404.html` | Página de error |
| `web/.htaccess` | Ajustes del servidor: error 404, caché y que Google no muestre las pruebas |

## Escribir un artículo

1. En GitHub, entra en `web/articulos/`, abre `plantilla.md` y copia todo su contenido.
2. Crea ahí un archivo nuevo. Su nombre será la dirección: `mi-articulo.md` se verá en `/mi-articulo/`. Usa solo minúsculas sin tildes, números y guiones.
3. Pega la plantilla, cambia los datos de arriba y escribe el texto debajo. Quita la línea `oculto: sí` cuando quieras que salga en «Sigue explorando».
4. Sube las imágenes a `web/img/`, mejor horizontales (16:9), y pon su nombre en el artículo.
5. Guarda con «Commit changes» en la rama de pruebas. Hostinger actualiza la web solo.

Datos de arriba:

| Dato | Qué es |
| --- | --- |
| `título` y `subtítulo` | El subtítulo puede quedar vacío |
| `entradilla` | Una o dos frases junto a la imagen |
| `descripción corta` | La frase de la tarjeta en «Sigue explorando» |
| `tipo` | Vídeo, Artículo, Experimentos… |
| `sección` | Cuántica, Ciencia cotidiana o Cosmos: decide el color de la cabecera |
| `fecha` | Año-mes-día: `2026-12-28` |
| `imagen` | Nombre del archivo en `web/img/` |
| `vídeo` | Dirección de YouTube. Si está vacío, sale solo la imagen |
| `oculto` | `sí` para que no salga en «Sigue explorando» ni en Google. Quien tenga la dirección puede verlo |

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
| `[pieza: receta-universo]` | Un dibujo a medida de `web/piezas/` |

Los archivos que solo tienen los datos de arriba son artículos que siguen en WordPress: salen en «Sigue explorando» y enlazan allí. Al añadirles el texto pasan a verse aquí.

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

Los enlaces del menú y de las publicaciones llevan a la web actual en WordPress, porque esas páginas todavía no están aquí.

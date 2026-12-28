# BeyondTheCMB

La web nueva de [beyondthecmb.com](https://beyondthecmb.com/): blog de divulgación científica y portfolio.

Son archivos normales de HTML, CSS y JavaScript. No hay nada que instalar ni compilar: Hostinger copia la carpeta `web/` tal cual.

## Qué hay en cada sitio

| Dónde | Qué es |
| --- | --- |
| `web/index.html` | Página principal: textos, enlaces y publicaciones |
| `web/de-que-esta-hecho-…/index.html` | Artículo del bizcocho. Cada artículo es una carpeta con el nombre de su dirección |
| `web/css/estilo.css` | Aspecto. Los colores, las letras y los márgenes están al principio |
| `web/css/articulo.css` | Aspecto de las páginas de artículo |
| `web/js/` | Animaciones: `cabecera.js` (círculo del banner), `plasma.js` (sus partículas) y `escalas.js` (ondas, taza y galaxia). `articulo.js` carga el vídeo y abre el bizcocho |
| `web/img/` y `web/fuentes/` | Imágenes y tipografías |
| `web/404.html` | Página de error |
| `web/.htaccess` | Ajustes del servidor: error 404, caché y que Google no muestre las pruebas |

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

Con Python instalado, desde la carpeta del repositorio:

```
python3 -m http.server 8000 --directory web
```

Y abre http://localhost:8000.

## De momento

Los enlaces del menú y de las publicaciones llevan a la web actual en WordPress, porque esas páginas todavía no están aquí.

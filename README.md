# SUPER AMANERADOS: LA BATALLA — v0.2
Juego de lucha arcade original de Alestra TV, para un jugador contra el ordenador. Funciona completamente en el navegador: HTML, CSS, Canvas y JavaScript; sin servidor propio ni dependencias externas.

## Publicar en GitHub Pages
1. Crea un repositorio público (por ejemplo, `super-amanerados`) en tu cuenta de GitHub.
2. Extrae el ZIP y sube sus archivos y la carpeta `assets` a la raíz del nuevo repositorio. No subas el ZIP como único archivo.
3. Confirma los cambios en `main`.
4. Settings > Pages > Deploy from a branch > main > /(root) > Save.
5. Cuando se publique, abre la URL proporcionada por GitHub. Si tu cuenta es AlestraTVpe y el repositorio se llama super-amanerados: https://alestratvpe.github.io/super-amanerados/
6. Para una prueba local puedes abrir index.html directamente desde la carpeta extraída.

## Personajes y torneo
Selecciona Alestra, Peluca, Olivares, Julio G, Arturito o Cri-Cri. Los cinco personajes restantes aparecen como rivales, cada uno en su escenario: estudio, concierto, estadio, mercado, arcade y arena de lucha. El penúltimo jefe es GUFY (gorila, templo de la jungla) y el último EL MARISCAL (hombre regordete de unos 50 años en disfraz de cangrejo, muelle costero). Cada lucha dura 60 segundos o termina por KO. Reintenta un combate perdido; vence a los siete para ser campeón.
El modo rápido permite pelear contra un rival normal. Hay tres dificultades.
No se incluye Pankesita.

## Controles
- A/D o flechas izquierda/derecha: movimiento.
- W o flecha arriba: salto.
- S o flecha abajo: bloquear.
- J: puño.
- K: patada.
- L: especial. Julio G lanza tres tamales.
- U: súper, solo con la barra al 100 %. Julio G desarrolla cuernos de toro y carga contra el rival.
- Esc: pausa.
- También hay botones táctiles.
El volumen se puede activar/desactivar. Los sonidos son sintetizados por el juego.

## Alcance de esta versión
Prototipo jugable: reutiliza recortes de los retratos existentes de Alestra TV y los combina con cuerpos articulados e ilustraciones de arenas hechas en Canvas. GUFY y EL MARISCAL son diseños provisionales originales. No son sprites fotorealistas dibujados cuadro por cuadro. No hay multijugador, ranking en línea, cuentas ni datos que guardar en un servidor. La apariencia final, el balance y los movimientos de cada luchador pueden refinarse después.
Se comprobó la sintaxis de JavaScript, el renderizado con Canvas y las transiciones centrales de combate mediante pruebas locales de Node (selección, progresión, tamales, súper, daño, pausa, jefe final). También se inspeccionaron fotogramas renderizados. El funcionamiento en un navegador real, en dispositivos móviles y el despliegue de GitHub Pages deben probarse antes del lanzamiento.

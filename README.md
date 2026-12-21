# La Torre del Tiempo

Aventura gráfica original para un jugador. La plaza y las seis escenas del Bosque encantado forman la primera entrega.

## Ejecución en Windows

Con Node.js 24 y npm, abre PowerShell en la carpeta del proyecto.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre la dirección local indicada por Vite, normalmente http://localhost:5173. Solo necesitas Internet para instalar las dependencias. Para detener el servidor usa Ctrl+C.

## Cómo jugar en la fase 1.5

Selecciona Nueva partida y elige uno de los tres espacios. Continuar abre el último guardado. Cargar partida muestra la ubicación, ciclo, tiempo jugado y recompensas. Eliminar y sobrescribir requieren confirmación.

Explora los dibujos con el puntero o con Tab y Enter. Mantén H para iluminar los objetos. En Opciones puedes activar el resaltado permanente, los nombres al explorar, el movimiento reducido y ajustar tamaño y volumen. El sistema también respeta la preferencia de movimiento reducido del equipo.

Pulsa sobre un objeto para investigarlo. Escape retrocede un nivel de inspección o cierra el diálogo actual. La mochila permite ampliar y seleccionar herramientas. Vuelve a seleccionar la misma para guardarla. En los mecanismos, pulsa directamente las piezas. Para intercambiar ruedas, elige una rueda y después un eje. El diario conserva observaciones del ciclo y melodías aprendidas. El piano acepta clics y las teclas 1 a 5.

En el claro, examina el tronco para ver los bocetos de los tres escondites. Busca la luna, la rosa y la estrella. Cuando las tengas, vuelve al tronco y pulsa dos huecos para intercambiar sus tallas. Cada número corresponde al lugar que muestra el boceto. El diario guarda la combinación del cofre hasta el final del ciclo.

La partida activa continúa mientras miras el diario o el menú de pausa. Guardar y salir detiene el reloj en la pantalla principal. Para probar ciclos cortos, activa el ajuste de 60 segundos y toca la Canción del Tiempo. El modo normal dura 30 minutos.

## Guardado y compatibilidad

Los datos pertenecen al perfil del navegador, dirección y puerto. Las claves torre.v2.1, torre.v2.2 y torre.v2.3 son independientes de torre.preferences. El primer espacio puede leer torre.v1 sin escribir sobre ella. La versión anterior no registraba tiempo acumulado ni número de ciclo. La copia empieza con esos contadores a cero y uno respectivamente. Se conservan recompensas y accesos desbloqueados. Las pistas sustituidas se adaptan al nuevo diseño.

Cada acción guarda la partida y el reloj se actualiza cada tres segundos en el almacenamiento. El ciclo conserva semilla, variantes, discos, ejes, espejos y orientaciones. Los conocimientos permanentes sobreviven al reinicio. El nivel de zoom, la herramienta seleccionada y las notas parciales tocadas en el piano no se guardan.

## Verificación y compilación

```powershell
npm.cmd test
npm.cmd run build
node checks/browser.js
npm.cmd exec -- vite preview
```

Las pruebas de Node recorren 90 semillas y cubren requisitos y soluciones, objetos, progreso, reloj y persistencia. El recorrido automatizado requiere Edge instalado y usa la última compilación. Vite genera dist con rutas relativas y recursos locales. Para la web sirve esa carpeta por HTTP local. El puerto de vista previa tiene su propio guardado.

## Ampliación

- src/data contiene escenas con posiciones porcentuales, pistas, soluciones, melodías, diálogos, objetos y modelos de economía y salud.
- src/core separa interacción, rutas, inventario, puzles, reloj, estado, almacenamiento, sonido y entrada. Los objetos temporales viven en cycle y los permanentes en memory.
- src/ui/art.js compone las ilustraciones de city.js, grove.js y rooms.js. svg.js conecta los objetos interactivos. menu.js y bag.js gestionan los menús y la mochila. src/main.js conecta la interfaz y el motor.
- Para USB serie, abrir el puerto elegido en el proceso principal de Electron con serialport. Separar mensajes JSON por salto de línea, limitar longitud y validar acciones e identificadores. Ejemplo de nota `{"action":"note","id":2}`. Enviar solo eventos válidos por IPC a un preload con contextBridge que exponga controller.subscribe(callback) y permita cancelar la suscripción. No pasar el evento IPC ni exponer Node. src/core/input.js admite notas 0–4 y puede ampliarse con nuevas acciones. No se necesita hardware.

## Escritorio y pendientes

La entrada Electron usa aislamiento de contexto, sandbox y Node desactivado en la interfaz. Para probar el empaquetado futuro en Windows instala las herramientas opcionales y ejecuta los scripts siguientes.

```powershell
npm.cmd install -D electron electron-builder
npm.cmd run desktop
npm.cmd run installer
```

El destino configurado es NSIS en release. Quedan pendientes validar y firmar el instalador, integrar el controlador físico, las otras cinco mazmorras, el interior de la torre, el uso de la máscara, el comercio, el banco y las trampas. Salud y economía disponen de modelos iniciales. Los gráficos y sonidos son provisionales.


# Trabajo práctico 14 - Reservas con autenticación y sesiones

## 1. Punto de partida

Nombre de la entrega: tp-14-salas-sesiones-mongodb
Punto de partida: copia del TP 13 terminado. Se conservan el sitio web, la API, las reservas y sus consultas. Este trabajo incorpora registro e inicio de sesión en la web y la API, persistencia de sesiones en MongoDB y protección de las escrituras de reservas.

## 2. Herramientas y base de datos

- Node.js: v24.19.0
- Express: v5.2.1
- Mongoose: v9.11.2
- Base de datos: MongoDB Atlas Free (M0), `reservas_salas_u14`
- Colección: `reservas`

## 3. Preparación y ejecución

1. Instalar las dependencias con `npm ci`.
2. Preparar una base gratuita en MongoDB Atlas con un usuario que tenga permiso para leer y guardar reservas.
3. Copiar `.env.example` como `.env` y colocar allí la dirección privada de conexión a la base.
4. Generar un secreto con node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))" y guardar el resultado como SESSION_SECRET solo en .env. Mantenerlo igual entre reinicios. Dejar SESSION_SECRET vacío en .env.example.
5. Si la colección está vacía, registrar una cuenta, iniciar sesión y crear desde el formulario al menos dos reservas ficticias válidas. Conservar una para las consultas y modificaciones, y usar otra para probar la eliminación. No cargar datos automáticamente ni repetir la carga si ya existen.
6. Iniciar el sitio con `npm start` y abrir `http://localhost:3000`.

Las fechas son ilustrativas. No se cargan reservas automáticamente ni se deben volver a crear si ya existen.

## 4. Conexión y comandos

La aplicación se conecta a MongoDB Atlas al iniciarse. En este proyecto se configuraron servidores DNS públicos para resolver la dirección de Atlas.

- Comprobar la conexión: `node --env-file .env scripts/comprobar-conexion.js`
- Revisar formato y errores de código: `npm run check`
- Iniciar la aplicación: `npm start`

## 5. Qué hace la aplicación

La aplicación permite gestionar reservas desde la web y la API: crear, consultar, editar, cambiar el estado y eliminar. También permite registrar usuarios e iniciar y cerrar sesión en ambas interfaces. Las sesiones se guardan en MongoDB; las consultas de reservas son públicas, pero las escrituras y los formularios asociados requieren una sesión activa. En el listado se puede buscar por estudiante, filtrar por sala, ordenar y paginar los resultados.

Cada reserva tiene estudiante, email, sala, fecha, turno, cantidad de personas y estado. El estado puede ser `pendiente` o `confirmada`; una reserva nueva comienza como `pendiente`.

Para editar desde la web, se abre el detalle de una reserva y se presiona **Editar reserva**. El formulario muestra los datos actuales. Al guardar, se reemplaza la reserva completa y se vuelve al listado.

## 6. Reglas de las operaciones

El formulario y la API verifican que los datos estén completos y sean válidos: email con `@`, sala y turno permitidos, personas entre 1 y 6, y estado `pendiente` o `confirmada`.

La API requiere los siete campos para un reemplazo completo con PUT. Si falta un campo o algún valor no es válido, responde con error y no modifica la reserva. Si un formulario web tiene errores, vuelve a mostrarse con los valores ingresados para poder corregirlos.

Un ID mal formado responde 400. Un ID con formato válido que no corresponde a una reserva existente responde 404. La fecha es ilustrativa: no se comprueba que sea futura. Tampoco se controla la disponibilidad de salas.

El formulario web para cambiar el estado solo admite `pendiente` o `confirmada` y modifica únicamente ese campo. La eliminación web requiere que la persona confirme con `confirmar=si`; se rechazan confirmaciones vacías, incorrectas o con campos extra. Después de una acción correcta, la web redirige al listado.

Para consultar reservas, q busca un fragmento del nombre del estudiante sin distinguir mayúsculas y trata los caracteres especiales como texto literal; admite hasta 60 caracteres. sala filtra por coincidencia exacta y admite hasta 80 caracteres. orden acepta estudiante, personas-asc o personas-desc; si se omite, usa estudiante. pagina va de 1 a 1000 y, si se omite, vale 1. limite va de 1 a 20 y, si se omite, vale 2. Se rechazan parámetros desconocidos, repetidos o inválidos con estado 400.

## 7. Pruebas realizadas

| Prueba | Resultado |
|---|---|
| `GET /api/auth/sesion` sin sesión | 401; sin datos de usuario |
| Registro API correcto y email duplicado | 201 con ID/email; 409 para el duplicado; sin clave ni hash en la respuesta |
| Registro API con clave corta y de más de 72 bytes | 400 en ambos casos |
| Login API con credenciales correctas e incorrectas | 200 y cookie `reservas.sid`; 401 genérico para clave incorrecta |
| Consulta de sesión y logout API | 200 con sesión; 204 al cerrar; 401 al consultar después |
| Escrituras API sin sesión (`POST`, `PUT`, `PATCH`, `DELETE`) | 401; el intento anónimo de crear reserva dejó `total: 0` |
| Reserva API con datos inválidos y eliminación de ID inexistente | 400 y 404, respectivamente |
| Flujo web con sesión | Registro sin login automático; login y operaciones de crear, editar, cambiar estado y eliminar correctas |
| Navegación y formularios web sin sesión | Acciones ocultas; formularios protegidos redirigen al login |
| Reinicio de Node con la misma base y `SESSION_SECRET` | `GET /api/auth/sesion` mantuvo 200 y el mismo usuario después del reinicio |
| `npm run check` | Prettier y ESLint sin errores |

## 8. Cambios realizados en este trabajo

Se incorporaron registro e inicio de sesión para la web y la API. Las claves se almacenan como hashes; las sesiones persisten en MongoDB y pueden cerrarse desde ambas interfaces. Las consultas de reservas siguen siendo públicas; los formularios y las operaciones de escritura requieren sesión. La navegación oculta las acciones que no corresponden al estado de sesión.

## 9. Protección de datos

En la colección usuarios se guarda el email normalizado y el hash de la clave; nunca la clave original. El hash permite verificar una clave con bcrypt.compare sin guardarla en texto plano. La sesión persistida en MongoDB contiene solo el ID y el email público del usuario; la cookie identifica esa sesión y SESSION_SECRET la firma. El registro no inicia sesión automáticamente: después de crear la cuenta hay que ingresar por separado. Cerrar sesión destruye la sesión actual; si no había una activa, la API responde 204 sin crear otra sesión. .env y sus credenciales son privadas; no se incluyen en la entrega.

## 10. Direcciones para probar

Con el servidor iniciado en `http://localhost:3000`:

| Uso | Dirección o método |
|---|---|
| Listado web y búsqueda | `GET /reservas?q=ana&sala=Sala%20Norte&orden=estudiante&pagina=1&limite=2` |
| Consulta paginada desde la API | `GET /api/reservas/consulta?q=ana&sala=Sala%20Norte&orden=estudiante&pagina=1&limite=2` |
| Ver las reservas desde la API | `GET /api/reservas` |
| Ver el detalle de una reserva | `GET /reservas/:id` |
| Consultar una reserva desde la API | `GET /api/reservas/:id` |
| Abrir el formulario de edición | `GET /reservas/:id/editar` |
| Guardar la edición | `POST /reservas/:id/editar` |
| Abrir el formulario para cambiar el estado | `GET /reservas/:id/estado` |
| Guardar el cambio de estado | `POST /reservas/:id/estado` |
| Abrir la confirmación de eliminación | `GET /reservas/:id/eliminar` |
| Confirmar la eliminación | `POST /reservas/:id/eliminar`, con `confirmar=si` |
| Reemplazar una reserva completa desde la API | `PUT /api/reservas/:id` |
| Actualizar campos permitidos desde la API | `PATCH /api/reservas/:id` |
| Eliminar una reserva desde la API | `DELETE /api/reservas/:id` |
| Registro web | `GET` y `POST /auth/registro` |
| Login web | `GET` y `POST /auth/login` |
| Logout web | `POST /auth/salir` |
| Registro API | `POST /api/auth/registro` |
| Login API | `POST /api/auth/login` |
| Estado de sesión API | `GET /api/auth/sesion` |
| Logout API | `POST /api/auth/salir` |

En las consultas, `q` busca por nombre; `sala` filtra por coincidencia exacta; `orden` acepta `estudiante`, `personas-asc` o `personas-desc`; y `pagina` y `limite` controlan la paginación.

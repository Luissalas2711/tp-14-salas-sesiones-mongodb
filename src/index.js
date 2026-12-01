const { crearServicioReserva } = require("./servicios/reservas");
const { crearControladorReservas } = require("./controladores/reservas");
const { crearApp } = require("./app");
const config = require("./config/entorno");
const conectarDB = require("./config/base-datos");
const mongoose = require("mongoose");
const Usuario = require("./modelos/usuario");
const {
  crearControladorAutenticacion,
} = require("./controladores/autenticacion");
const { crearServicioUsuarios } = require("./servicios/usuarios");

const servicioReservas = crearServicioReserva();
const controladorReservas = crearControladorReservas(servicioReservas);
const servicioUsuarios = crearServicioUsuarios();
const controladorAutenticacion =
  crearControladorAutenticacion(servicioUsuarios);

const iniciarServidor = async () => {
  await conectarDB();
  await Usuario.init();

  const app = crearApp({
    controladorReservas,
    controladorAutenticacion,
    formatoRegistro: config.formatoRegistro,
    sessionSecret: config.sessionSecret,
    cookieSecure: config.cookieSecure,
  });

  const servidor = app.listen(config.puerto, () => {
    console.log(`Servidor escuchando en http://localhost:${config.puerto}`);
  });

  let cerrando = false;

  const cerrarServidor = () => {
    if (cerrando) {
      return;
    }

    cerrando = true;

    servidor.close(async (error) => {
      if (error) {
        console.error("Error al cerrar el servidor:", error);
        process.exitCode = 1;
      }

      try {
        await mongoose.connection.close();
        console.log("Servidor y conexión a MongoDB cerrados");
      } catch (error) {
        console.error("Error al cerrar MongoDB:", error);
        process.exitCode = 1;
      }
    });
  };

  process.on("SIGINT", cerrarServidor);
  process.on("SIGTERM", cerrarServidor);
};

iniciarServidor();

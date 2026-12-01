const express = require("express");

const crearRouterAutenticacion = (controladorAutenticacion) => {
  const router = express.Router();

  router.get("/registro", controladorAutenticacion.mostrarRegistro);

  router.post("/registro", controladorAutenticacion.registrar);

  router.get("/login", controladorAutenticacion.mostrarLogin);

  router.post("/login", controladorAutenticacion.ingresar);

  router.post("/salir", controladorAutenticacion.cerrarSesionWeb);

  return router;
};

module.exports = { crearRouterAutenticacion };

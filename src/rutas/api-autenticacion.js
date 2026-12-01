const express = require("express");

const crearRouterApiAutenticacion = (controladorAutenticacion) => {
  const router = express.Router();

  router.post("/registro", controladorAutenticacion.registrarApi);

  router.post("/login", controladorAutenticacion.ingresarApi);

  router.get("/sesion", controladorAutenticacion.consultarSesionApi);

  router.post("/salir", controladorAutenticacion.cerrarSesionApi);

  return router;
};

module.exports = { crearRouterApiAutenticacion };

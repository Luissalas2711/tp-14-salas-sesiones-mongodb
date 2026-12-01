const express = require("express");
const {
  validarApiReserva,
  validarCamposActualizacion,
} = require("../middleware/validar-api-reservas");
const { exigirSesion } = require("../middleware/sesiones");

const crearRouterApiReservas = (controladorReservas) => {
  const router = express.Router();

  router.get("/", controladorReservas.listarApi);
  router.get("/consulta", controladorReservas.consultarApi);
  router.get("/:id", controladorReservas.obtenerApiPorId);
  router.post(
    "/",
    exigirSesion,
    validarApiReserva,
    controladorReservas.crearApi,
  );
  router.put(
    "/:id",
    exigirSesion,
    validarCamposActualizacion({ reemplazo: true }),
    controladorReservas.actualizarApi,
  );
  router.patch(
    "/:id",
    exigirSesion,
    validarCamposActualizacion(),
    controladorReservas.actualizarApi,
  );
  router.delete("/:id", exigirSesion, controladorReservas.eliminarApi);

  return router;
};

module.exports = { crearRouterApiReservas };

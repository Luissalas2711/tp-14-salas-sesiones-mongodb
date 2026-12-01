const express = require("express");
const { asignarSeccion, validarReserva } = require("../middleware/reservas");
const { exigirSesion } = require("../middleware/sesiones");

const crearRouterReservas = (controladorReservas) => {
  const router = express.Router();

  router.use(asignarSeccion);
  router.get("/", controladorReservas.listarReservas);
  router.get(
    "/nueva",
    exigirSesion,
    controladorReservas.formularioNuevaReserva,
  );
  router.get(
    "/:id/editar",
    exigirSesion,
    controladorReservas.formularioEditarReserva,
  );
  router.get(
    "/:id/estado",
    exigirSesion,
    controladorReservas.formularioEstadoReserva,
  );
  router.get(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.formularioEliminarReserva,
  );
  router.post(
    "/:id/eliminar",
    exigirSesion,
    controladorReservas.confirmarEliminacionReserva,
  );
  router.get("/:id", controladorReservas.obtenerReservaPorId);
  router.post(
    "/:id/editar",
    exigirSesion,
    controladorReservas.guardarEdicionReserva,
  );
  router.post(
    "/:id/estado",
    exigirSesion,
    controladorReservas.guardarEstadoReserva,
  );
  router.post(
    "/",
    exigirSesion,
    validarReserva,
    controladorReservas.crearReserva,
  );

  return router;
};

module.exports = { crearRouterReservas };

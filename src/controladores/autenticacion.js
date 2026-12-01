const crearControladorAutenticacion = (servicio) => {
  const mostrarRegistro = (req, res) => {
    res.render("autenticacion/registro", {
      titulo: "Registro de usuario",
      errores: [],
      valores: {},
    });
  };

  const mostrarLogin = (req, res) => {
    res.render("autenticacion/login", {
      titulo: "Iniciar sesión",
      errores: [],
      valores: {},
    });
  };

  const registrar = async (req, res, next) => {
    const { email, clave } = req.body || {};

    try {
      const usuario = await servicio.registrar(email, clave);

      return res.status(201).render("autenticacion/registro", {
        titulo: "Registro completado",
        errores: [],
        valores: {},
        mensaje: `Cuenta creada para ${usuario.email}.`,
      });
    } catch (error) {
      if (error.status === 400 || error.status === 409) {
        return res.status(error.status).render("autenticacion/registro", {
          titulo: "Registro de usuario",
          errores: [error.message],
          valores: { email: typeof email === "string" ? email.trim() : "" },
        });
      }

      return next(error);
    }
  };

  const registrarApi = async (req, res, next) => {
    const { email, clave } = req.body || {};

    try {
      const usuario = await servicio.registrar(email, clave);
      return res.status(201).json(usuario);
    } catch (error) {
      if (error.status === 400 || error.status === 409) {
        return res.status(error.status).json({ error: error.message });
      }

      return next(error);
    }
  };

  const ingresar = async (req, res, next) => {
    const { email, clave } = req.body || {};

    try {
      const usuario = await servicio.autenticar(email, clave);

      req.session.regenerate((error) => {
        if (error) return next(error);

        req.session.usuario = usuario;

        req.session.save((error) => {
          if (error) return next(error);
          return res.redirect(303, "/reservas");
        });
      });
    } catch (error) {
      if (error.status === 400 || error.status === 401) {
        return res.status(error.status).render("autenticacion/login", {
          titulo: "Iniciar sesión",
          errores: [error.message],
          valores: { email: typeof email === "string" ? email.trim() : "" },
        });
      }

      return next(error);
    }
  };

  const ingresarApi = async (req, res, next) => {
    const { email, clave } = req.body || {};
    let usuario;

    try {
      usuario = await servicio.autenticar(email, clave);
    } catch (error) {
      if (error.status === 400 || error.status === 401) {
        return res.status(error.status).json({ error: error.message });
      }

      return next(error);
    }

    req.session.regenerate((error) => {
      if (error) return next(error);

      req.session.usuario = usuario;

      req.session.save((error) => {
        if (error) return next(error);
        return res.status(200).json(usuario);
      });
    });
  };

  const consultarSesionApi = (req, res) => {
    if (!req.session.usuario) {
      return res.status(401).json({ error: "No hay una sesion activa" });
    }

    return res.status(200).json(req.session.usuario);
  };

  const cerrarSesionApi = (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);

      res.clearCookie("reservas.sid", { path: "/" });
      return res.status(204).end();
    });
  };

  const cerrarSesionWeb = (req, res, next) => {
    req.session.destroy((error) => {
      if (error) return next(error);

      res.clearCookie("reservas.sid", { path: "/" });
      return res.redirect(303, "/");
    });
  };

  return {
    mostrarRegistro,
    registrar,
    registrarApi,
    mostrarLogin,
    ingresar,
    ingresarApi,
    consultarSesionApi,
    cerrarSesionApi,
    cerrarSesionWeb,
  };
};

module.exports = { crearControladorAutenticacion };

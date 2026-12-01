const exigirSesion = (req, res, next) => {
  if (req.session?.usuario) {
    return next();
  }

  if (req.originalUrl.startsWith("/api/")) {
    return res.status(401).json({ error: "Se requiere iniciar sesión" });
  }

  return res.redirect(303, "/auth/login");
};

module.exports = { exigirSesion };

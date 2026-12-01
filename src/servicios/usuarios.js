const bcrypt = require("bcryptjs");
const { Buffer } = require("node:buffer");
const Usuario = require("../modelos/usuario");

const crearServicioUsuarios = () => {
  const registrar = async (email, clave) => {
    if (typeof email !== "string" || typeof clave !== "string") {
      const error = new Error("Email y clave deben ser texto");
      error.status = 400;
      throw error;
    }

    const emailNormalizado = email.trim().toLowerCase();

    if (!emailNormalizado || !emailNormalizado.includes("@")) {
      const error = new Error("El email no es válido");
      error.status = 400;
      throw error;
    }

    if (Array.from(clave).length < 12) {
      const error = new Error("La clave debe tener al menos 12 caracteres");
      error.status = 400;
      throw error;
    }

    if (Buffer.byteLength(clave, "utf8") > 72) {
      const error = new Error("La clave no puede superar los 72 bytes");
      error.status = 400;
      throw error;
    }

    const claveHash = await bcrypt.hash(clave, 12);

    let usuario;

    try {
      usuario = await Usuario.create({
        email: emailNormalizado,
        claveHash,
      });
    } catch (error) {
      if (error.code === 11000) {
        const conflicto = new Error("El email ya está registrado");
        conflicto.status = 409;
        throw conflicto;
      }

      throw error;
    }

    return {
      id: usuario._id.toString(),
      email: usuario.email,
    };
  };

  const autenticar = async (email, clave) => {
    if (
      typeof email !== "string" ||
      typeof clave !== "string" ||
      !email.trim() ||
      !email.trim().includes("@")
    ) {
      const error = new Error("Email y clave deben tener un formato válido");
      error.status = 400;
      throw error;
    }

    const emailNormalizado = email.trim().toLowerCase();
    const usuario = await Usuario.findOne({
      email: emailNormalizado,
    }).select("+claveHash");

    if (!usuario || !(await bcrypt.compare(clave, usuario.claveHash))) {
      const error = new Error("Credenciales incorrectas");
      error.status = 401;
      throw error;
    }

    return {
      id: usuario._id.toString(),
      email: usuario.email,
    };
  };

  return { registrar, autenticar };
};

module.exports = { crearServicioUsuarios };

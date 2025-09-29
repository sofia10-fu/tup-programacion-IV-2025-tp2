import express from "express";
import db from "./config/db.js";
import {
  validarId,
  validarLados,
  validarValidaciones,
} from "./middlewares/validaciones.js";

const app = express();
const port = 3000;

app.use(express.json());

const obtenerSuperficie = (lado1, lado2) => {
  return lado1 * lado2;
};

const obtenerPerimetro = (lado1, lado2) => {
  return 2 * (lado1 + lado2);
};

app.get("/", (req, res) => {
  res.send("HOLA MUNDO");
});

app.get("/rectangulos", async (req, res) => {
  const sql = "SELECT * FROM rectangulos";
  const [rows] = await db.execute(sql);
  res.json({
    success: true,
    data: rows,
  });
});

app.get(
  "/rectangulos/:id",
  validarId,
  validarValidaciones,
  async (req, res) => {
    const { id } = req.params;

    const [rows] = await db.execute("SELECT * from rectangulos WHERE id = ?", [
      id,
    ]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: "No encontrado" });
    }
    res.json({
      success: true,
      data: rows[0],
    });
  }
);

app.post(
  "/rectangulos",
  validarLados,
  validarValidaciones,
  async (req, res) => {
    const { lado1, lado2 } = req.body;
    const perimetro = obtenerPerimetro(lado1, lado2);
    const superficie = obtenerSuperficie(lado1, lado2);
    const [result] = await db.execute(
      "INSERT INTO rectangulos(lado_1, lado_2, perimetro, superficie) VALUES (?,?,?,?)",
      [lado1, lado2, perimetro, superficie]
    );
    res.status(201).json({
      success: true,
      message: "Guardado",
      data: { id: result.insertId, lado1, lado2, perimetro, superficie },
    });
  }
);

app.put(
  "/rectangulos/:id",
  validarId,
  validarValidaciones,
  async (req, res) => {
    const { id } = req.params;
    const { lado1, lado2 } = req.body;
    const perimetro = obtenerPerimetro(lado1, lado2);
    const superficie = obtenerSuperficie(lado1, lado2);

    const [result] = await db.execute(
      "UPDATE rectangulos SET lado_1 = ?,  lado_2 = ?, perimetro = ?, superficie = ? WHERE id = ?",
      [lado1, lado2, perimetro, superficie, id]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "No encontrado" });
    }
    res.status(201).json({
      success: true,
      message: "Rectangulo actualizado",
      data: { id: result.insertId, lado1, lado2, perimetro, superficie },
    });
  }
);

app.delete(
  "/rectangulos/:id",
  validarId,
  validarValidaciones,
  async (req, res) => {
    const { id } = req.params;
    const [result] = await db.execute("DELETE FROM rectangulos WHERE id = ?", [
      id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: "No encontrado" });
    }
    res.status(201).json({
      success: true,
      message: "Rectangulos eliminados",
    });
  }
);

app.listen(port, () => {
  console.log("Servidor funcionando");
});

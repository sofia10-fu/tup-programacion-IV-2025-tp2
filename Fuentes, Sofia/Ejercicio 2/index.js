import express from "express";
import db from "./config/db.js";
import {
  validarDescripcion,
  validarId,
  validarValidaciones,
  queryCompletado,
} from "./middlewares/validaciones.js";

const app = express();
const port = 3000;

app.use(express.json());

app.get("/", (req, res) => {
  res.send("HOLA MUNDO");
});

app.get("/tareas", queryCompletado, async (req, res) => {
  const sql = "SELECT * FROM tareas";
  let params = [];
  if (typeof completado !== "undefined") {
    sql += "WHERE completado =?";
    params.push(completado === "true" ? 1 : 0);
  }
  const [rows] = await db.execute(sql, params);
  const tareas = rows.map((tarea) => ({
    ...tarea,
    completado: Boolean(tarea.completado),
  }));
  res.json({ success: true, data: tareas });
});

app.get("/tareas:id", validarId, validarValidaciones, async (req, res) => {
  const { id } = req.params;
  const sql = "SELECT * FROM tareas WHERE id = ?";
  const [rows] = await db.execute(sql, [id]);
  if (rows.length === 0) {
    return res
      .status(404)
      .json({ success: false, message: "Tarea no encontrada" });
  }
  const tarea = { ...rows[0], completado: Boolean(rows[0].completado) };
  res.json({ success: true, data: tarea });
});

app.post(
  "/tareas",
  validarDescripcion,
  validarValidaciones,
  async (req, res) => {
    const { descripcion } = req.body;
    const sqlCheck = "SELECT * FROM tareas WHERE descripcion = ?";
    const [existingRows] = await db.execute(sqlCheck, [descripcion]);
    if (existingRows.length > 0) {
      return res
        .status(400)
        .json({ success: false, message: "La tarea ya existe" });
    }
    const sql = "INSERT INTO tareas (descripcion) VALUES (?)";
    const [result] = await db.execute(sql, [descripcion]);
    res.status(201).json({
      success: true,
      data: { id: result.insertId, descripcion },
    });
  }
);

app.put("/:id", validarValidaciones, async (req, res) => {
  const id = parseInt(req.params.id);
  const { completado } = req.body;
  const sqlUpdate = "UPDATE tareas SET completado = ? WHERE id = ?";
  const [rows] = await db.execute(sqlUpdate, [completado, id]);
  if (rows.length === 0) {
    return res
      .status(400)
      .json({ success: false, message: "Tarea no encontrada" });
  }
});

app.delete("/:id", validarId, validarValidaciones, async (req, res) => {
  const { id } = req.params;
  const sqlDelete = "DELETE FROM tarea WHERE id = ?";
  const [result] = await db.execute(sqlDelete, [id]);
  if (result.affectedRows === 0) {
    return res.status(404).json({
      success: false,
      message: "No se encontro la tarea",
    });
  }
  res.json({ success: true, message: "Tarea eliminada" });
});

app.listen(port, () => {
  console.log("Servidor funcionando");
});

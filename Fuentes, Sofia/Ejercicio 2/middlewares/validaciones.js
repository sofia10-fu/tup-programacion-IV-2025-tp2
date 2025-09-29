import { body,param, validationResult} from "express-validator";

export const validarDescripcion = body("descripcion")
  .exists().withMessage("La descripción es obligatoria")
  .isString().withMessage("La descripción debe ser una cadena de texto")
  .notEmpty().withMessage("La descripción no puede estar vacía")
  .isLength({ max: 255 }).withMessage("La descripción no puede exceder los 255 caracteres");

export const validarId = [param("id").isInt({ min: 1 }).withMessage("El 'id' debe ser un número positivo mayor a 0")]

export const validarValidaciones = (req, res, next) => {
  const validacion = validationResult(req); 
  if (!validacion.isEmpty()) {
    return res.status(400).json({
        success: false,
        message: "Error en la validación",
        errors: validacion.array(),
  }
    )};
    next();
};

export const queryCompletado = (req, res, next) => {
  const { completado } = req.query;
  if (typeof completado !== "undefined" && completado !== "true" && completado !== "false") {
    return res.status(400).json({
      success: false,
      message: "El parámetro 'completado' debe ser 'true' o 'false'",
    });
  }
  next();
};  
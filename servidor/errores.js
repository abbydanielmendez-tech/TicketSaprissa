/** Error con código HTTP; app.js lo convierte en { error, ...detalles }. */
export class ErrorHttp extends Error { constructor(estado, mensaje, detalles = {}) { super(mensaje); this.estado = estado; this.detalles = detalles; } }

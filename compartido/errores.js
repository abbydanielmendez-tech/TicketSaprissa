/** Error con código HTTP. El servidor lo convierte en { error, ...detalles }; la versión sin servidor lo usa tal cual. */
export class ErrorHttp extends Error { constructor(estado, mensaje, detalles = {}) { super(mensaje); this.estado = estado; this.detalles = detalles; } }

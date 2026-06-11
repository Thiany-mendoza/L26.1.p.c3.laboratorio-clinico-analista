import Cl_mExamen from "../models/Cl_mExamen.js";
import Cl_mEstudio from "../models/Cl_mEstudio.js";
import Cl_sEstudio from "../services/Cl_sEstudio.js";
import Cl_sExamen from "../services/Cl_sExamen.js";
export default class Cl_cAnalista {
    modelo;
    vista;
    examenActual = null;
    estudiosActuales = [];
    constructor({ modelo, vista }) {
        this.modelo = modelo;
        this.vista = vista;
        this.vista.onSeleccionarExamen((examen) => this.onSeleccionarExamen(examen));
        this.vista.onFiltrar((filtro) => {
            this.vista.mostrarExamenes(this.modelo.filtrarExamenes(filtro));
        });
        this.vista.onGuardarResultado((resultados) => this.onGuardarResultado(resultados));
        this.vista.onEnviarWhatsApp(() => this.onEnviarWhatsApp());
        this.vista.mostrar();
        this.cargarExamenes();
    }
    async cargarExamenes() {
        const resultado = await Cl_sExamen.getExamenes();
        if (!resultado.ok) {
            alert("Error: No se pudo conectar con el servidor");
            return;
        }
        const examenes = resultado.tabla.map((e) => new Cl_mExamen({
            id: e.id,
            nombrePaciente: e.nombrePaciente,
            cedulaPaciente: e.cedulaPaciente ?? "",
            whatsappPaciente: e.whatsappPaciente,
            estado: e.estado,
            monto: e.monto,
            metodoPago: e.metodoPago,
            fecha: new Date(e.fecha),
        }));
        this.modelo.examenes = examenes;
        this.vista.mostrarExamenes(this.modelo.filtrarExamenes("todos"));
    }
    async onSeleccionarExamen(examen) {
        this.examenActual = examen;
        // Carga los estudios desde el MockAPI usando el ID del examen
        const resultado = await Cl_sEstudio.getEstudios(examen.id);
        if (!resultado.ok) {
            alert("Error al cargar estudios");
            return;
        }
        this.estudiosActuales = resultado.tabla.map((e) => new Cl_mEstudio({
            id: e.id,
            examenId: e.examenId,
            nombre: e.nombre,
            codigo: e.codigo ?? "",
            unidad: e.unidad,
            rangoReferencia: e.rangoReferencia,
            resultado: e.resultado ?? "",
        }));
        this.vista.mostrarEstudios(this.estudiosActuales, examen);
    }
    async onGuardarResultado(resultados) {
        let guardadosCount = 0;
        let errores = [];
        // Filtrar estudios que tienen un valor de resultado ingresado
        const resultadosFiltrados = resultados.filter(r => r.resultado.trim() !== "");
        if (resultadosFiltrados.length === 0) {
            alert("Por favor, ingrese al menos un resultado.");
            return;
        }
        for (const item of resultadosFiltrados) {
            const res = await Cl_sEstudio.actualizarResultado(item.estudioId, item.resultado);
            if (res.ok) {
                guardadosCount++;
                const index = this.estudiosActuales.findIndex(e => e.id === item.estudioId);
                if (index !== -1) {
                    this.estudiosActuales[index].resultado = item.resultado;
                }
            }
            else {
                errores.push(`${item.nombre}: ${res.mensaje}`);
            }
        }
        if (guardadosCount > 0) {
            alert("Resultados guardados con éxito.");
        }
        if (errores.length > 0) {
            alert("Algunos resultados no se pudieron guardar:\n" + errores.join("\n"));
        }
        if (guardadosCount > 0 && this.examenActual) {
            // Si todos los estudios tienen un resultado, cambia el estado a "listo"
            const todosListos = this.estudiosActuales.every(e => e.resultado && e.resultado.trim() !== "");
            if (todosListos && this.examenActual.estado !== "listo") {
                await Cl_sExamen.actualizarExamen(this.examenActual.id, { estado: "listo" });
                this.examenActual.estado = "listo";
            }
            this.onSeleccionarExamen(this.examenActual); // refresca tabla de estudios
            this.cargarExamenes(); // refresca tabla izquierda
        }
    }
    onEnviarWhatsApp() {
        if (!this.examenActual) {
            alert("Seleccione un examen primero");
            return;
        }
        const lineas = this.estudiosActuales.map((e) => `*${e.nombre}*: ${e.resultado || "pendiente"} ${e.unidad} (ref: ${e.rangoReferencia})`);
        const mensaje = encodeURIComponent(`Hola ${this.examenActual.nombrePaciente}, sus resultados de laboratorio son:\n\n` +
            lineas.join("\n") +
            `\n\nGracias por confiar en nosotros.`);
        const numero = this.examenActual.whatsappPaciente.replace(/\D/g, "");
        window.open(`https://wa.me/${numero}?text=${mensaje}`, "_blank");
    }
}
//# sourceMappingURL=Cl_cAnalista.js.map
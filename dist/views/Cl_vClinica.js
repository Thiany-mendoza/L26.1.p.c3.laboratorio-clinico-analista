import { ESTUDIOS_DISPONIBLES } from "../models/Cl_mEstudio.js";
export default class Cl_vClinica {
    // Lista
    secLaboratorio;
    tblExamenes;
    statTotal = document.getElementById("stat-total");
    statPendiente = document.getElementById("stat-pendiente");
    statListo = document.getElementById("stat-listo");
    btFiltroTodos = document.getElementById("lab_filtroTodos");
    btFiltroPendientes = document.getElementById("lab_filtroPendientes");
    btFiltroListos = document.getElementById("lab_filtroListos");
    btAbrirNuevoExamen = document.getElementById("lab_btNuevoExamen");
    // Nuevo Examen (Modal)
    modalNuevoExamen = document.getElementById("modal_nuevoExamen");
    btCerrarTop = document.getElementById("examen_btCerrarTop");
    inNombrePaciente = document.getElementById("examen_inNombrePaciente");
    inCedulaPaciente = document.getElementById("examen_inCedulaPaciente");
    inWhatsappPaciente = document.getElementById("examen_inWhatsappPaciente");
    selMetodoPago = document.getElementById("examen_selMetodoPago");
    inFecha = document.getElementById("examen_inFecha");
    btGuardarExamen = document.getElementById("examen_btEnviar");
    btCancelarExamen = document.getElementById("examen_btVolver");
    chkEstudiosContenedor = document.getElementById("examen_chkEstudios");
    // Estudios
    secEstudio;
    emptyState = document.getElementById("lab-empty-state");
    inEstudioId = document.getElementById("estudio_inEstudioId");
    infoExamen = document.getElementById("estudio_pacienteInfo");
    btCerrarEstudio = document.getElementById("estudio_btVolver");
    tblEstudios = document.getElementById("estudio_tblRegistros");
    _verEstudiosCallback = null;
    _eliminarEstudioCallback = null;
    // Consultas/Reportes
    selEstudioReporte = document.getElementById("reportes_selEstudio");
    btConsultarReporte = document.getElementById("reportes_btConsultar");
    divResultadoReporte = document.getElementById("reportes_resultado");
    lblMontoReporte = document.getElementById("reportes_lblMonto");
    lstPacientesReporte = document.getElementById("reportes_lstPacientes");
    _consultarReporteCallback = null;
    constructor() {
        this.secLaboratorio = document.getElementById("laboratorio");
        this.tblExamenes = document.getElementById("laboratorio_tblRegistros");
        this.secEstudio = document.getElementById("estudio");
        ESTUDIOS_DISPONIBLES.forEach((estudio) => {
            const label = document.createElement("label");
            label.className = "checkbox-item";
            const chk = document.createElement("input");
            chk.type = "checkbox";
            chk.value = estudio.nombre;
            const span = document.createElement("span");
            span.textContent = `${estudio.nombre} (Bs ${estudio.precio})`;
            label.appendChild(chk);
            label.appendChild(span);
            this.chkEstudiosContenedor.appendChild(label);
        });
        this.btAbrirNuevoExamen.onclick = () => this.mostrarPanelNuevoExamen();
        this.btCerrarTop.onclick = () => this.ocultarPanelNuevoExamen();
        // Poblar select de consultas
        ESTUDIOS_DISPONIBLES.forEach((estudio) => {
            const option = document.createElement("option");
            option.value = estudio.codigo;
            option.textContent = `${estudio.codigo} — ${estudio.nombre}`;
            this.selEstudioReporte.appendChild(option);
        });
        this.btConsultarReporte.onclick = () => {
            const codigo = this.selEstudioReporte.value;
            this._consultarReporteCallback?.(codigo);
        };
    }
    // --- GETTERS EXAMEN ---
    get nombrePaciente() { return this.inNombrePaciente.value.trim(); }
    get cedulaPaciente() { return this.inCedulaPaciente.value.trim(); }
    get whatsappPaciente() { return this.inWhatsappPaciente.value.trim(); }
    get metodoPago() { return this.selMetodoPago.value; }
    get fecha() { return new Date(this.inFecha.value); }
    get estudioId() { return this.inEstudioId.value; }
    get estudiosSeleccionados() {
        const checkboxes = this.chkEstudiosContenedor.querySelectorAll("input[type='checkbox']:checked");
        const seleccionados = [];
        checkboxes.forEach(chk => {
            const estudioDef = ESTUDIOS_DISPONIBLES.find(e => e.nombre === chk.value);
            if (estudioDef)
                seleccionados.push(estudioDef);
        });
        return seleccionados;
    }
    // --- LISTA EXAMENES ---
    mostrarExamenes(examenes) {
        if (this.statTotal)
            this.statTotal.textContent = String(examenes.length);
        if (this.statPendiente)
            this.statPendiente.textContent = String(examenes.filter(e => e.estado === "pendiente").length);
        if (this.statListo)
            this.statListo.textContent = String(examenes.filter(e => e.estado === "listo").length);
        this.tblExamenes.innerHTML = "";
        if (examenes.length === 0) {
            this.tblExamenes.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--gray-400);padding:24px;">Sin exámenes registrados</td></tr>`;
            return;
        }
        examenes.forEach((examen) => {
            const tr = document.createElement("tr");
            tr.style.cursor = "pointer";
            const fechaStr = examen.fecha instanceof Date && !isNaN(examen.fecha.getTime())
                ? examen.fecha.toLocaleDateString("es-VE", { day: "2-digit", month: "short" })
                : "—";
            tr.innerHTML = `
        <td><strong>${examen.nombrePaciente}</strong><br><small style="color:var(--gray-400)">${examen.cedulaPaciente} · ${examen.whatsappPaciente}</small></td>
        <td><span class="badge badge-${examen.estado}">${examen.estado}</span></td>
        <td>${fechaStr}</td>
        <td><strong>Bs ${examen.monto.toFixed(2)}</strong></td>
        <td><button type="button" class="btn btn-secondary" style="font-size:12px;height:28px;">Ver estudios</button></td>
      `;
            const btn = tr.querySelector("button");
            btn.onclick = (ev) => {
                ev.stopPropagation();
                this._verEstudiosCallback?.(examen);
            };
            this.tblExamenes.appendChild(tr);
        });
    }
    onFiltrar(callback) {
        const botones = [this.btFiltroTodos, this.btFiltroPendientes, this.btFiltroListos];
        const setActivo = (btn) => {
            botones.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
        };
        this.btFiltroTodos.onclick = () => { setActivo(this.btFiltroTodos); callback("todos"); };
        this.btFiltroPendientes.onclick = () => { setActivo(this.btFiltroPendientes); callback("pendiente"); };
        this.btFiltroListos.onclick = () => { setActivo(this.btFiltroListos); callback("listo"); };
    }
    onVerEstudios(callback) {
        this._verEstudiosCallback = callback;
    }
    // --- NUEVO EXAMEN ---
    onGuardarExamen(callback) { this.btGuardarExamen.onclick = callback; }
    onCancelarExamen(callback) { this.btCancelarExamen.onclick = callback; }
    // --- ESTUDIOS ---
    mostrarInfoExamen(paciente, info) {
        this.infoExamen.textContent = `${paciente}  ·  ${info}`;
    }
    mostrarEstudios(estudios) {
        this.tblEstudios.innerHTML = "";
        if (estudios.length === 0) {
            this.tblEstudios.innerHTML = `<tr><td colspan="5" style="text-align:center;color:var(--gray-400);padding:20px;">Sin estudios registrados</td></tr>`;
            return;
        }
        estudios.forEach((est) => {
            const tr = document.createElement("tr");
            tr.style.cursor = "pointer";
            tr.innerHTML = `
        <td>${est.nombre}</td>
        <td>${est.unidad}</td>
        <td>${est.rangoReferencia}</td>
        <td>Bs ${est.precio?.toFixed(2) ?? "0.00"}</td>
        <td>${est.resultado || "<span style='color:var(--gray-400)'>Pendiente</span>"}</td>
        <td style="text-align: right;">
          <button type="button" class="btn btn-danger btn-eliminar-estudio" style="padding: 4px 8px; height: auto;">🗑️</button>
        </td>
      `;
            const btnEliminar = tr.querySelector(".btn-eliminar-estudio");
            btnEliminar.onclick = (e) => {
                e.stopPropagation();
                this._eliminarEstudioCallback?.(est.id);
            };
            tr.onclick = () => {
                this.tblEstudios.querySelectorAll("tr").forEach(r => r.classList.remove("row-selected"));
                tr.classList.add("row-selected");
                this.inEstudioId.value = est.id;
            };
            this.tblEstudios.appendChild(tr);
        });
    }
    onEliminarEstudio(callback) { this._eliminarEstudioCallback = callback; }
    onCerrarEstudios(callback) { this.btCerrarEstudio.onclick = callback; }
    // --- PANELES VISIBILITY ---
    mostrarPanelNuevoExamen() {
        // Clear form
        this.inNombrePaciente.value = "";
        this.inCedulaPaciente.value = "";
        this.inWhatsappPaciente.value = "";
        this.inFecha.value = "";
        // Clear checkboxes
        const checkboxes = this.chkEstudiosContenedor.querySelectorAll("input[type='checkbox']");
        checkboxes.forEach(chk => chk.checked = false);
        this.modalNuevoExamen.showModal();
    }
    ocultarPanelNuevoExamen() {
        this.modalNuevoExamen.close();
    }
    mostrarPanelEstudios() {
        this.secLaboratorio.removeAttribute("hidden");
        this.emptyState.setAttribute("hidden", "true");
        this.secEstudio.removeAttribute("hidden");
    }
    ocultarPanelEstudios() {
        this.secEstudio.setAttribute("hidden", "true");
        this.emptyState.removeAttribute("hidden");
    }
    onConsultarReporte(callback) {
        this._consultarReporteCallback = callback;
    }
    mostrarResultadoReporte(monto, pacientes) {
        this.lblMontoReporte.textContent = `Bs ${monto.toFixed(2)}`;
        this.lstPacientesReporte.innerHTML = "";
        if (pacientes.length === 0) {
            const li = document.createElement("li");
            li.textContent = "Ningún paciente realizado";
            li.style.color = "var(--gray-400)";
            this.lstPacientesReporte.appendChild(li);
        }
        else {
            pacientes.forEach(p => {
                const li = document.createElement("li");
                li.textContent = p;
                this.lstPacientesReporte.appendChild(li);
            });
        }
        this.divResultadoReporte.style.display = "block";
    }
}
//# sourceMappingURL=Cl_vClinica.js.map
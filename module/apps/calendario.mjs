/**
 * Calendario de la Iglesia (ambientación improvisada a petición del usuario; el libro solo dice que se vive en el
 * ciclo XV, p. 31). Año de 12 meses de 30 días con nombres de las labores del campo, semana de 7 días y horas
 * canónicas. No cambia el calendario interno de Foundry: se calcula a partir del tiempo del mundo más un desfase.
 *   - «Ajustar la fecha» cambia el desfase (el tiempo del mundo no pasa: no vence nada).
 *   - «Avanzar hasta esta fecha» hace pasar el tiempo del mundo (vencen los plazos que toque).
 */
import { SISTEMA } from "../config.mjs";

export const MESES = ["Lumbre", "Escarcha", "Poda", "Brotes", "Flores", "Heno", "Siega", "Trilla", "Vendimia", "Sementera", "Montanera", "Matanza"];
export const DIAS_SEMANA = ["Día del Señor", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
/** Horas canónicas: [nombre, hora de comienzo]. */
export const HORAS = [["Maitines", 0], ["Laudes", 3], ["Prima", 6], ["Tercia", 9], ["Sexta", 12], ["Nona", 15], ["Vísperas", 18], ["Completas", 21]];
const DIA = 86400, DIAS_MES = 30, DIAS_ANIO = 360;
const mod = (a, n) => ((a % n) + n) % n;

export function romano(n) {
  let r = "", x = Math.max(1, Math.floor(n));
  for (const [v, s] of [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]) while (x >= v) { r += s; x -= v; }
  return r;
}

export function componentes(t = game.time.worldTime) {
  const s = Math.floor(t + (game.settings.get(SISTEMA, "calendarioDesfase") ?? 0));
  const totalDias = Math.floor(s / DIA), seg = mod(s, DIA);
  const anio = Math.floor(totalDias / DIAS_ANIO) + 1, diaAnio = mod(totalDias, DIAS_ANIO);
  const mes = Math.floor(diaAnio / DIAS_MES) + 1, dia = mod(diaAnio, DIAS_MES) + 1;
  const hora = Math.floor(seg / 3600), minuto = Math.floor((seg % 3600) / 60);
  const canonica = [...HORAS].reverse().find(h => hora >= h[1])[0];
  return { ciclo: game.settings.get(SISTEMA, "calendarioCiclo") ?? 15, anio, mes, dia, hora, minuto, semana: DIAS_SEMANA[mod(totalDias, 7)], canonica, totalDias, deDia: hora >= 6 && hora < 20 };
}

export function fechaTexto(t) {
  const c = componentes(t);
  return `${c.semana}, ${c.dia} de ${MESES[c.mes - 1]}, año ${c.anio} del ciclo ${romano(c.ciclo)} · ${c.canonica} (${String(c.hora).padStart(2, "0")}:${String(c.minuto).padStart(2, "0")})`;
}

/** Mes absoluto (para la paga mensual de los empleados). */
export const mesAbsoluto = (t) => { const c = componentes(t); return c.anio * 12 + c.mes; };

/** Segundos «de calendario» de una fecha (sin el desfase). */
const segundosDe = ({ anio, mes, dia, hora, minuto }) => (((anio - 1) * DIAS_ANIO + (mes - 1) * DIAS_MES + (dia - 1)) * DIA) + hora * 3600 + minuto * 60;

export async function dialogoFecha() {
  if (!game.user.isGM) return ui.notifications.warn("La fecha la cambia el Maestresala.");
  const c = componentes();
  const num = (n, v, min, max) => `<input type="number" name="${n}" value="${v}" min="${min}" max="${max}" style="width:5em">`;
  const content = `<div class="pdr-dialogo-fecha">
    <p class="pdr-pista">Calendario de la Iglesia: 12 meses de 30 días, semana de 7 días y horas canónicas.</p>
    <div class="form-group"><label>Ciclo</label>${num("ciclo", c.ciclo, 1, 99)}<label>Año</label>${num("anio", c.anio, 1, 9999)}</div>
    <div class="form-group"><label>Día</label>${num("dia", c.dia, 1, 30)}<label>Mes</label><select name="mes">${MESES.map((m, i) => `<option value="${i + 1}" ${i + 1 === c.mes ? "selected" : ""}>${i + 1} · ${m}</option>`).join("")}</select></div>
    <div class="form-group"><label>Hora</label>${num("hora", c.hora, 0, 23)}<label>Minuto</label>${num("minuto", c.minuto, 0, 59)}</div>
    <p class="pdr-pista"><strong>Ajustar la fecha</strong> no hace pasar el tiempo (no vence nada). <strong>Avanzar hasta esta fecha</strong> hace pasar el tiempo del mundo y vencen los plazos que toque (solo hacia delante).</p>
  </div>`;
  const leer = (b) => { const e = b.form.elements, n = (k) => Number(e[k].value) || 0; return { ciclo: Math.max(1, n("ciclo")), anio: Math.max(1, n("anio")), mes: Math.min(12, Math.max(1, n("mes"))), dia: Math.min(30, Math.max(1, n("dia"))), hora: Math.min(23, Math.max(0, n("hora"))), minuto: Math.min(59, Math.max(0, n("minuto"))) }; };
  const res = await foundry.applications.api.DialogV2.wait({
    window: { title: "Fecha del mundo" }, classes: ["pdr-dialogo"], content, rejectClose: false,
    buttons: [
      { action: "ajustar", label: "Ajustar la fecha", icon: "fa-solid fa-pen", callback: (ev, b) => ({ modo: "ajustar", f: leer(b) }) },
      { action: "avanzar", label: "Avanzar hasta esta fecha", icon: "fa-solid fa-forward", default: true, callback: (ev, b) => ({ modo: "avanzar", f: leer(b) }) }
    ]
  });
  if (!res) return;
  const objetivo = segundosDe(res.f);
  await game.settings.set(SISTEMA, "calendarioCiclo", res.f.ciclo);
  if (res.modo === "ajustar") await game.settings.set(SISTEMA, "calendarioDesfase", objetivo - game.time.worldTime);
  else {
    const delta = objetivo - (game.time.worldTime + game.settings.get(SISTEMA, "calendarioDesfase"));
    if (delta <= 0) return ui.notifications.warn("Esa fecha no es posterior a la actual: usa «Ajustar la fecha».");
    await game.time.advance(delta);
  }
  foundry.applications.instances.get("pdr-visor")?.render();
}

export function registrarCalendario() {
  game.settings.register(SISTEMA, "calendarioCiclo", { scope: "world", config: false, type: Number, default: 15 });
  // Desfase inicial: el tiempo 0 del mundo es el día 1 de Lumbre del año 1, a las 8:00 (Prima)
  game.settings.register(SISTEMA, "calendarioDesfase", { scope: "world", config: false, type: Number, default: 8 * 3600,
    onChange: () => foundry.applications.instances.get("pdr-visor")?.render() });
  Hooks.on("updateWorldTime", () => { const v = foundry.applications.instances.get("pdr-visor"); if (v?.rendered && v.tab === "camino") v.render(); });
}

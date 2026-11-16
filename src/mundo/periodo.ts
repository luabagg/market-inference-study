export const PERIODO = {
  inicio: "2026-08-01",
  dias: 90,
};

/** Returns the UTC date for a zero-based day in the analysis period. */
export const dataDoPeriodo = (dia: number): Date =>
  new Date(Date.parse(`${PERIODO.inicio}T00:00:00Z`) + dia * 86_400_000);

const formato = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });
export const PERIODO_LABEL = `${formato.format(dataDoPeriodo(0))} a ${formato.format(dataDoPeriodo(PERIODO.dias - 1))}`;

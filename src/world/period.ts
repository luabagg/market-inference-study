export const ANALYSIS_PERIOD = {
  inicio: "2026-08-01",
  dias: 90,
};

/** Returns the UTC date for a zero-based day in the analysis period. */
export const periodDate = (dia: number): Date =>
  new Date(Date.parse(`${ANALYSIS_PERIOD.inicio}T00:00:00Z`) + dia * 86_400_000);

const formato = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });
export const ANALYSIS_PERIOD_LABEL = `${formato.format(periodDate(0))} a ${formato.format(periodDate(ANALYSIS_PERIOD.dias - 1))}`;

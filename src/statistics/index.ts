/**
 * Ponto único de troca do motor. O app inteiro recebe `engine` daqui e o repassa
 * como argumento para as funções que montam simulações e estudos.
 */
import { studentEngine } from "./student";
import { referenceEngine } from "./reference";
import type { SamplingEngine } from "./types";

export const engine: SamplingEngine =
  process.env.NEXT_PUBLIC_MOTOR === "aluno" || process.env.MOTOR === "aluno" ? studentEngine : referenceEngine;

export type * from "./types";

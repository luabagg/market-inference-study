/**
 * Seu motor de amostragem.
 *
 * Preencha cada função seguindo a apostila indicada. Para usar este motor:
 *   - nos testes:  MOTOR=aluno pnpm test
 *   - no app:      NEXT_PUBLIC_MOTOR=aluno pnpm dev
 *
 * Os testes em `engine.test.ts` usam os exemplos resolvidos das apostilas, então
 * você sabe que acertou quando eles passam. `reference.ts` tem uma versão pronta
 * caso queira comparar depois.
 */
import type { SamplingEngine } from "./types";

const pendente = (onde: string) => (): never => {
  throw new Error(`Ainda não implementado: ${onde}`);
};

export const studentEngine: SamplingEngine = {
  z: pendente("Parte II, §6 (quantis z)"),
  aas: {
    draw: pendente("Parte I, §4 (AAS sem reposição)"),
    inclusionProbability: pendente("Parte I, §4.2 (πi = n/N)"),
    estimateMean: pendente("Parte II, §4.1 (média sob AAS)"),
    estimateTotal: pendente("Parte II, §4.1 (total sob AAS)"),
    estimateProportion: pendente("Parte II, §9.2 (proporção sob AAS)"),
    sampleSizeForMean: pendente("Parte II, §7.2 (tamanho para média)"),
    sampleSizeForProportion: pendente("Parte II, §10.2 (tamanho para proporção)"),
  },
  aes: {
    allocate: pendente("Parte III, §5–6 (alocação)"),
    draw: pendente("Parte III, §2 (seleção por estrato)"),
    estimateMean: pendente("Parte III, §3.2 e §4.2 (média sob AES)"),
    estimateTotal: pendente("Parte III, §3.1 e §4.1 (total sob AES)"),
    sampleSizeForMean: pendente("Parte III, §7 (tamanho total)"),
  },
  as: {
    draw: pendente("Parte IV, §1.1 (seleção sistemática)"),
    estimateMean: pendente("Parte IV, §5 (estimadores de variância)"),
  },
  ht: {
    weights: pendente("Parte I, §10 (wi = 1/πi)"),
    total: pendente("Parte I, §10 (Ŷ_HT)"),
  },
};

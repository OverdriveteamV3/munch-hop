import { streetBlocksBetween } from "@/lib/dispatch/blocks";
import type { GeoPoint } from "@/types/maps-providers";
import type { TransportationMode } from "@/types/workforce";

export interface WorkerRankingInput {
  workerId: string;
  online: boolean;
  approvedForDelivery: boolean;
  transportation: TransportationMode;
  workerPoint: GeoPoint;
  merchantPoint: GeoPoint;
  hasActiveJob: boolean;
  estimatedCompletionMinutes: number;
  zoneEligible: boolean;
}

export interface RankedWorker {
  workerId: string;
  score: number;
  distanceBlocks: number;
  reasons: string[];
}

export function rankEligibleWorkers(
  candidates: WorkerRankingInput[],
): RankedWorker[] {
  const ranked: RankedWorker[] = [];
  for (const c of candidates) {
    if (!c.online || !c.approvedForDelivery || !c.zoneEligible) continue;
    const distanceBlocks = streetBlocksBetween(c.workerPoint, c.merchantPoint);
    let score = 100;
    const reasons: string[] = [];
    score -= distanceBlocks * 4;
    reasons.push(`${distanceBlocks.toFixed(1)} blocks to merchant`);
    if (c.hasActiveJob) {
      score -= 35;
      score -= c.estimatedCompletionMinutes * 0.8;
      reasons.push(`busy ~${c.estimatedCompletionMinutes}m`);
    }
    if (c.transportation === "bicycle" || c.transportation === "e_bike") {
      score += 6;
      reasons.push("faster mode");
    }
    if (c.transportation === "walking") {
      score += 2;
      reasons.push("walking-first fit");
    }
    ranked.push({ workerId: c.workerId, score, distanceBlocks, reasons });
  }
  return ranked.sort((a, b) => b.score - a.score);
}
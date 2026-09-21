// Unresolved Zone Revisit Queue Manager for RES-Q ROVER
// Tracks sectors with inconclusive evidence for strategic multi-angle reassessment

import { Zone } from '../types/simulation';

export interface RevisitItem {
  zoneId: string;
  row: number;
  col: number;
  initialEstimatedProb: number;
  markedAtTimestamp: number;
  revisitAttempts: number;
  suspicionNotes: string;
}

export class RevisitQueueManager {
  private queue: RevisitItem[] = [];

  public getQueue(): RevisitItem[] {
    return [...this.queue];
  }

  public getQueueSize(): number {
    return this.queue.length;
  }

  public enqueueZone(zone: Zone, suspicionNotes: string): boolean {
    // Avoid duplicate entries
    const existingIndex = this.queue.findIndex(item => item.zoneId === zone.id);
    if (existingIndex !== -1) {
      this.queue[existingIndex].revisitAttempts += 1;
      this.queue[existingIndex].suspicionNotes = suspicionNotes;
      return false;
    }

    this.queue.push({
      zoneId: zone.id,
      row: zone.row,
      col: zone.col,
      initialEstimatedProb: zone.estimatedProbability,
      markedAtTimestamp: Date.now(),
      revisitAttempts: zone.revisitCount,
      suspicionNotes,
    });
    return true;
  }

  public removeZone(zoneId: string) {
    this.queue = this.queue.filter(item => item.zoneId !== zoneId);
  }

  public popNextRevisit(): RevisitItem | null {
    if (this.queue.length === 0) return null;
    return this.queue.shift() || null;
  }

  public clear() {
    this.queue = [];
  }
}

export const revisitQueueManager = new RevisitQueueManager();

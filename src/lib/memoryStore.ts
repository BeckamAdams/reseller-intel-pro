
import type { Store, AsinRow } from "./types";
export class MemoryStore implements Store {
  private asins: Record<string, AsinRow> = {};
  private presets: { name: string; buy: number; sell: number; fees: number }[] = [];
  async listASINs(){ return Object.values(this.asins); }
  async upsertASIN(r: AsinRow){ this.asins[r.asin] = { ...r, updated_at: new Date().toISOString() }; }
  async removeASIN(a: string){ delete this.asins[a]; }
  async saveCalcPreset(p){ this.presets.push(p); }
  async listCalcPresets(){ return this.presets; }
}

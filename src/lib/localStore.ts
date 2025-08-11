
import localforage from "localforage";
import type { Store, AsinRow } from "./types";

localforage.config({ name: "reseller-intel" });

export class LocalStore implements Store {
  private async get<T>(key: string, fallback: T): Promise<T> {
    const v = await localforage.getItem<T>(key);
    return (v as T) ?? fallback;
  }
  async listASINs(){ return this.get<AsinRow[]>("asins", []); }
  async upsertASIN(r: AsinRow){
    const list = await this.listASINs();
    const idx = list.findIndex(x => x.asin === r.asin);
    const row = { ...r, updated_at: new Date().toISOString() };
    if (idx >= 0) list[idx] = row; else list.push(row);
    await localforage.setItem("asins", list);
  }
  async removeASIN(asin: string){
    const list = await this.listASINs();
    const next = list.filter(x => x.asin !== asin);
    await localforage.setItem("asins", next);
  }
  async saveCalcPreset(p){ 
    const list = await this.get("presets", [] as any[]);
    list.push(p);
    await localforage.setItem("presets", list);
  }
  async listCalcPresets(){ return this.get("presets", [] as any[]); }
}

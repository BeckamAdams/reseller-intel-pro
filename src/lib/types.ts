
export type AsinRow = {
  asin: string;
  title: string;
  buy: number;
  sell: number;
  fees: number;
  drops?: number;
  estMoSales?: number;
  roi?: number;
  margin?: number;
  created_at?: string;
  updated_at?: string;
};

export interface Store {
  listASINs(): Promise<AsinRow[]>;
  upsertASIN(row: AsinRow): Promise<void>;
  removeASIN(asin: string): Promise<void>;
  saveCalcPreset(preset: { name: string; buy: number; sell: number; fees: number }): Promise<void>;
  listCalcPresets(): Promise<{ name: string; buy: number; sell: number; fees: number }[]>;
}

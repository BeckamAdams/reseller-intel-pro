
import { MemoryStore } from "./memoryStore";
import { LocalStore } from "./localStore";
export function getStore(isPro: boolean){
  return isPro ? new LocalStore() : new MemoryStore();
}

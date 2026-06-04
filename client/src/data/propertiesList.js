import { property as p1, purchaseCost as pc1, annualData as ad1, netCost as nc1 } from './properties/7orvalia';
import { property as p2, purchaseCost as pc2, annualData as ad2, netCost as nc2 } from './properties/3sologinkin';

export const PROPERTIES = [
  { ...p1, purchaseCost: pc1, annualData: ad1, netCost: nc1 },
  { ...p2, purchaseCost: pc2, annualData: ad2, netCost: nc2 },
];

export function getPropertyById(id) {
  return PROPERTIES.find((p) => p.id === id) ?? null;
}

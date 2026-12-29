import type { CollectionRequest } from "@/lib/requests";

export type OperatorStats = {
  totalAssigned: number;
  activeAssignments: number;
  completedCollections: number;
  totalCollectedWeightKg: number;
  totalFinalValue: number;
};

export type OperatorAccount = {
  id: string;
  name: string;
  email: string;
  phoneNumber: string | null;
  role: "operator";
  active: boolean;
  banned: boolean;
  banReason: string | null;
  stats: OperatorStats;
  hasCollectionRecords: boolean;
  canDelete: boolean;
  createdAt: string | null;
  updatedAt: string | null;
};

export type OperatorDetail = OperatorAccount & {
  assignedRequests: CollectionRequest[];
};

export type OperatorDeleteResult =
  | { action: "deleted"; id: string }
  | { action: "deactivated"; operator: OperatorAccount };

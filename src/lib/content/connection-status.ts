export type ConnectionCheck = { name: string; ok: boolean };
export type ConnectionStatus = {
  state: "not-configured" | "unverified" | "connected" | "error";
  message: string;
  checks?: ConnectionCheck[];
  checkedAt?: string;
};

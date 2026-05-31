export enum ClaimStatus {
  OPEN = 'open',
  IN_REVIEW = 'in_review',
  CLOSED = 'closed',
}

export const CLAIM_STATUS_TRANSITIONS: Record<ClaimStatus, ClaimStatus[]> = {
  [ClaimStatus.OPEN]: [ClaimStatus.IN_REVIEW],
  [ClaimStatus.IN_REVIEW]: [ClaimStatus.CLOSED, ClaimStatus.OPEN],
  [ClaimStatus.CLOSED]: [],
};

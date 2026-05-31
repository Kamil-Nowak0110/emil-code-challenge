# Requires grpcurl: https://github.com/fullstorydev/grpcurl
$body = @{
  user_id = "demo-user-123"
  policy_number = "POL-GRPC-001"
  incident_date = "2024-06-15"
  description = "Created via gRPC demo script"
  claim_type = "property_damage"
  contact_email = "grpc@example.com"
} | ConvertTo-Json -Compress

grpcurl -plaintext -d $body localhost:50051 claim.ClaimService/CreateClaim

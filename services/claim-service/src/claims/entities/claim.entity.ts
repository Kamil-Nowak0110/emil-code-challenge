import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  Index,
} from 'typeorm';
import { ClaimStatus } from '../claim-status.enum';

@Entity('claims')
export class Claim {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Index()
  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ name: 'policy_number' })
  policyNumber!: string;

  @Column({ name: 'incident_date', type: 'date' })
  incidentDate!: string;

  @Column({ type: 'text' })
  description!: string;

  @Column({
    type: 'enum',
    enum: ClaimStatus,
    default: ClaimStatus.OPEN,
  })
  status!: ClaimStatus;

  @Column({ name: 'claim_type' })
  claimType!: string;

  @Column({ name: 'contact_email' })
  contactEmail!: string;

  @Column({ name: 'contact_phone', type: 'varchar', nullable: true })
  contactPhone!: string | null;

  @Column({ type: 'jsonb', nullable: true, default: {} })
  metadata!: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}

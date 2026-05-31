import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { FunnelConfig } from './funnel-config.entity';
import { FunnelConfigJson } from '../funnel.types';

@Entity('funnel_versions')
export class FunnelVersion {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'funnel_config_id' })
  funnelConfigId!: string;

  @ManyToOne(() => FunnelConfig, (fc) => fc.versions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'funnel_config_id' })
  funnelConfig!: FunnelConfig;

  @Column()
  version!: number;

  @Column({ type: 'jsonb' })
  config!: FunnelConfigJson;

  @Column({ type: 'varchar', nullable: true })
  changelog!: string | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}

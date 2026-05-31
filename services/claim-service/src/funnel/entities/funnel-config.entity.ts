import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { FunnelVersion } from './funnel-version.entity';
import { FunnelConfigJson } from '../funnel.types';

@Entity('funnel_configs')
export class FunnelConfig {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  slug!: string;

  @Column()
  name!: string;

  @Column({ name: 'is_active', default: true })
  isActive!: boolean;

  @Column({ name: 'ab_variant', type: 'varchar', nullable: true })
  abVariant!: string | null;

  @Column({ type: 'jsonb' })
  config!: FunnelConfigJson;

  @Column({ default: 1 })
  version!: number;

  @OneToMany(() => FunnelVersion, (v) => v.funnelConfig)
  versions!: FunnelVersion[];

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}

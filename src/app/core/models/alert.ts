import { AlertType } from './alert-type';

export interface Alert {
  readonly id: string;
  readonly type: AlertType;
  readonly title: string;
  readonly message: string;
  readonly createdAt: Date;
  readonly readAt?: Date | null;
}

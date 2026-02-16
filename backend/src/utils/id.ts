import { nanoid } from 'nanoid';

export function generateTemplateId(): string {
  return `tpl_${nanoid(10)}`;
}

export function generateRecordingId(): string {
  return `rec_${nanoid(10)}`;
}

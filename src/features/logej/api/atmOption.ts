// The option shape the screens build from useAtmList items via mapAtmOptions.
// Mirrors the inline map the old class screens did: value = atm_label,
// name = "{atm_label} - {name}", carrying id/account_no/merk for the requests.
import type { AtmListItem } from './useAtmList';

export interface AtmOption {
  id: string;
  account_no: string;
  value: string;
  name: string;
  merk?: string;
}

export const mapAtmOptions = (items: AtmListItem[]): AtmOption[] =>
  items.map(({ id, account_no, atm_label, name, merk }) => ({
    id,
    account_no,
    value: atm_label,
    name: `${atm_label} - ${name.trim()}`,
    merk,
  }));

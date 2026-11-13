// Spoken sentences for the kitchen and waiter apps (Hindi + English mix, as staff speak).
// Each situation has exactly ONE fixed wording. The same event always produces the same sentence,
// so the server can record it once (DB + storage bucket) and replay it instead of calling the TTS API again.

const tableNo = (val?: string | null) => (val ? String(val).replace(/^T-0?/, '') : '');

export function kitchenOrderAnnouncement(t: any): string {
  const items: any[] = t.items || [];
  const shown = items.slice(0, 5).map((it) => {
    const qty = it.quantity > 1 ? `${it.quantity} ` : '';
    const portion = it.variant_name_snapshot ? ` ${it.variant_name_snapshot}` : '';
    return `${qty}${it.name_snapshot}${portion}`;
  });
  const extra = items.length - shown.length;
  const dishes = shown.join(', ') + (extra > 0 ? ` और ${extra} items` : '');

  const place =
    t.order_type === 'dine_in' && t.table_number ? `Table number ${tableNo(t.table_number)} पर` : 'Takeaway के लिए';
  const again = t.round_number > 1;
  const note = t.order_notes ? ` Note है: ${String(t.order_notes).slice(0, 80)}.` : '';

  return again
    ? `${place} दोबारा ऑर्डर आया है! ${dishes}.${note}`
    : `नया ऑर्डर! ${place} ${dishes}.${note}`;
}

export function waiterRequestAnnouncement(r: any): string {
  const n = tableNo(r.table_number);
  const table = n ? `Table number ${n}` : 'एक table';
  switch (r.request_type) {
    case 'water':
      return `${table} ने water bottle मांगी है।`;
    case 'cutlery':
      return `${table} ने cutlery मांगी है।`;
    case 'bill':
      return `${table} ने bill मांगा है।`;
    case 'cleaning':
      return `${table} की सफाई करवानी है।`;
    case 'waiter':
      return `${table} ने waiter को बुलाया है।`;
    default: {
      const note = r.notes ? ` ${String(r.notes).slice(0, 80)}.` : '';
      return `${table} पर service request आई है।${note}`;
    }
  }
}

// Spoken when the kitchen marks an order 'ready' and it must be served to the guest.
export function orderReadyAnnouncement(o: any): string {
  const n = tableNo(o.table_number);
  const isTable = o.order_type !== 'takeaway' && Boolean(n);
  const place = isTable ? `Table number ${n}` : 'Takeaway';
  const round = o.round_number > 1 ? ' का दूसरा round' : '';
  const target = isTable ? `${place}${round} का ऑर्डर` : `${place} का ऑर्डर`;
  return `${target} तैयार है, कृपया serve कीजिए।`;
}

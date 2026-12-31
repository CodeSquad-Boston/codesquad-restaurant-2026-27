import { useEffect, useState } from 'react';
import { KITCHEN_COLUMNS } from '@codesquad/shared';
import { api } from '../../../api/client.js';

// ===================================================================
// THE WALKING SKELETON for the kitchen: it loads orders and counts them per column.
//   BOH-01 OrderTicket card · BOH-02 4-column board (mock-up K1)
//   BOH-04 bump buttons + timers · BOH-16 live updates with Server-Sent Events
// ===================================================================
export default function OrderBoardPage() {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api('/api/kitchen/orders').then(setOrders).catch((err) => console.error(err));
  }, []);

  return (
    <main className="container">
      <h1>Order board</h1>
      <ul>
        {KITCHEN_COLUMNS.map((col) => (
          <li key={col.status}>
            {col.label}: {orders.filter((o) => o.status === col.status).length}
          </li>
        ))}
      </ul>
    </main>
  );
}

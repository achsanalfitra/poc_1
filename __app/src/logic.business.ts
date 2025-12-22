import { Hono } from 'hono';
import { SupabaseUnchecked, useSupabase } from './supabase';
import { StatusCode } from 'hono/utils/http-status';

export const logicBusiness = new Hono();

enum workingArea {
  north = 'North',
  east = 'East',
  south = 'South',
  west = 'West',
}

enum allocationStatus {
  completed = 'Completed',
  scheduled = 'Scheduled',
  cancelled = 'Cancelled',
}

const __clientsData = [
  {
    name: 'Daniella',
    area: workingArea.north,
    start_date: '2025-11-01T12:00:00Z',
  },
  {
    name: 'James Dowry',
    area: workingArea.east,
    start_date: '2025-10-01T12:00:00Z',
  },
  {
    name: 'Alice',
    area: workingArea.south,
    start_date: '2025-02-01T12:00:00Z',
  },
  {
    name: 'Bob Dylane',
    area: workingArea.west,
    start_date: '2025-03-01T12:00:00Z',
  },
  {
    name: 'Charlie',
    area: workingArea.north,
    start_date: '2025-06-01T12:00:00Z',
  },
  {
    name: 'Dave matthews',
    area: workingArea.east,
    start_date: '2025-06-01T12:00:00Z',
  },
];

const __staffData = [
  {
    name: 'Dwayne East',
    area: workingArea.east,
  },
  {
    name: 'Dwayne West',
    area: workingArea.west,
  },
  {
    name: 'Dwayne North',
    area: workingArea.north,
  },
  {
    name: 'Dwayne South',
    area: workingArea.south,
  },
];

const __allocationsData = [
  {
    date: '2025-11-10T12:00:00Z',
    client_id: 1,
    staff_id: 1,
    hours: 8,
    hourly_rate: 10,
    status: allocationStatus.completed,
  },
  {
    date: '2025-11-15T12:00:00Z',
    client_id: 2,
    staff_id: 2,
    hours: 5,
    hourly_rate: 15,
    status: allocationStatus.completed,
  },
  {
    date: '2025-11-20T12:00:00Z',
    client_id: 5,
    staff_id: 1,
    hours: 10,
    hourly_rate: 20,
    status: allocationStatus.completed,
  },
  {
    date: '2025-12-05T12:00:00Z',
    client_id: 1,
    staff_id: 1,
    hours: 4,
    hourly_rate: 7.5,
    status: allocationStatus.completed,
  },
  {
    date: '2025-12-10T12:00:00Z',
    client_id: 3,
    staff_id: 3,
    hours: 10,
    hourly_rate: 12,
    status: allocationStatus.completed,
  },
  {
    date: '2025-12-12T12:00:00Z',
    client_id: 5,
    staff_id: 2,
    hours: 40,
    hourly_rate: 20,
    status: allocationStatus.completed,
  },
  {
    date: '2025-12-15T12:00:00Z',
    client_id: 4,
    staff_id: 1,
    hours: 10,
    hourly_rate: 50,
    status: allocationStatus.cancelled,
  },
  {
    date: '2025-12-20T12:00:00Z',
    client_id: 6,
    staff_id: 2,
    hours: 5,
    hourly_rate: 15,
    status: allocationStatus.scheduled,
  },
];

logicBusiness.use(useSupabase);
logicBusiness.get('/reset/:table', async (c) => {
  const table = c.req.param('table');
  let dbError = 0;
  try {
    const db = await SupabaseUnchecked();
    const { error } = await db.rpc('truncate_table', { target_table: table });

    if (error) throw error;
  } catch (e) {
    dbError = 1;
  }
  const status: StatusCode = dbError === 1 ? 500 : 200;
  const body = dbError === 1 ? 'fail to reset table' : 'reset table succesful';

  c.status(status);
  return c.body(body);
});

logicBusiness.get('/insert/:table', async (c) => {
  const table = c.req.param('table');

  let data;
  // short circuit for wrong table
  switch (table) {
    case 'clients':
      data = __clientsData;
      break;
    case 'staff':
      data = __staffData;
      break;
    case 'allocations':
      data = __allocationsData;
      break;
    default:
      c.status(404);
      return c.body('not found');
  }

  let dbError = 0;
  try {
    const db = await SupabaseUnchecked();
    const { error } = await db.from(table).upsert(data);

    if (error) throw error;
  } catch (e) {
    dbError = 1;
  }
  const status: StatusCode = dbError === 1 ? 500 : 200;
  const body = dbError === 1 ? 'fail to insert data' : 'insert data succesful';

  c.status(status);
  return c.body(body);
});

logicBusiness.get('/derive/:method', async (c) => {
  const method = c.req.param('method');
  switch (method) {
    case 'revenue':
      break;
    case 'total_hours':
      break;
    case 'area_performance':
      break;
    case 'client_cohorts':
      break;
    default:
      c.status(404);
      return c.body('not found');
  }

  let dbError = 0;
  let data;
  let error;
  try {
    const db = await SupabaseUnchecked();

    ({ data, error } = await db.rpc(method, {
      start_date: '2025-12-01T12:00:00Z',
      end_date: '2026-01-01T12:00:00Z',
    }));

    if (data === undefined || error) {
      console.log(error);
      throw undefined;
    }
  } catch (e) {
    dbError = 1;
  }
  const status: StatusCode = dbError === 1 ? 500 : 200;
  const body = dbError === 1 ? 'fail to calculate' : JSON.stringify(data);

  c.status(status);
  return c.body(body);
});

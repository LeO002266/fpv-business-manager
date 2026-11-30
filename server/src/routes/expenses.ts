import { Router } from 'express';
import { getAdapter } from '../db/index.js';
import crypto from 'node:crypto';

export const expensesRouter = Router();

expensesRouter.get('/', async (req, res) => {
  try {
    const db = getAdapter();
    const orgId = req.user?.organizationId || 'org-fpv-default';
    const { category, expense_type, billing_treatment, client_id, project_id, start_date, end_date } = req.query;

    const params: any[] = [orgId];
    const conditions: string[] = [];
    let pIdx = 2;
    const ph = () => db.isPg ? `$${pIdx++}` : '?';

    if (category) { conditions.push(`e.category = ${ph()}`); params.push(category); }
    if (expense_type) { conditions.push(`e.expense_type = ${ph()}`); params.push(expense_type); }
    if (billing_treatment) { conditions.push(`e.billing_treatment = ${ph()}`); params.push(billing_treatment); }
    if (client_id) { conditions.push(`e.client_id = ${ph()}`); params.push(client_id); }
    if (project_id) { conditions.push(`e.project_id = ${ph()}`); params.push(project_id); }
    if (start_date && end_date) {
      conditions.push(`e.expense_date BETWEEN ${ph()} AND ${ph()}`);
      params.push(start_date, end_date);
    }

    const where = conditions.length ? ' AND ' + conditions.join(' AND ') : '';
    const expenses = await db.query<any>(
      `SELECT e.*, c.name as client_name, p.name as project_name, v.name as vehicle_name, tm.name as spent_by_name
       FROM expenses e
       LEFT JOIN clients c ON e.client_id = c.id
       LEFT JOIN projects p ON e.project_id = p.id
       LEFT JOIN vehicles v ON e.vehicle_id = v.id
       LEFT JOIN team_members tm ON e.spent_by_id = tm.id
       WHERE e.organization_id = ${db.isPg ? '$1' : '?'}${where}
       ORDER BY e.expense_date DESC`,
      params
    );
    res.json(expenses);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

expensesRouter.post('/', async (req, res) => {
  try {
    const db = getAdapter();
    const orgId = req.user?.organizationId || 'org-fpv-default';
    const {
      client_id, project_id, vehicle_id, spent_by_id, expense_date,
      category, expense_type, description, from_location, to_location,
      travel_mode, trip_type, distance_km, vehicle_mileage,
      fuel_price_per_liter, amount, currency, exchange_rate,
      billing_treatment, receipt_url, vendor_name, payment_method, notes
    } = req.body;

    if (!category || !expense_date) {
      return res.status(400).json({ error: 'Category and expense date are required' });
    }

    const id = 'exp-' + crypto.randomBytes(4).toString('hex');
    const dist = Number(distance_km) || 0;
    const mileage = Number(vehicle_mileage) || 0;
    const fuelPrice = Number(fuel_price_per_liter) || 0;

    let calculatedFuel = 0;
    if (dist > 0 && mileage > 0 && fuelPrice > 0 && ['Petrol', 'Diesel'].includes(category)) {
      calculatedFuel = Math.round(((dist / mileage) * fuelPrice) * 100) / 100;
    }

    const enteredAmount = Number(amount) || 0;
    const finalAmount = enteredAmount > 0 ? enteredAmount : calculatedFuel;
    const exRate = Number(exchange_rate) || 1.0;
    const baseAmount = finalAmount * exRate;

    let finalType = expense_type;
    if (!finalType) {
      const travelCats = ['Petrol', 'Diesel', 'Charging', 'Toll', 'Parking', 'Hotel', 'Food', 'Flight Ticket', 'Train Ticket', 'Bus Ticket', 'Taxi', 'Local Transport'];
      const capCats = ['Equipment Purchase', 'Battery Purchase', 'Accessories'];
      if (travelCats.includes(category)) finalType = 'Travel';
      else if (capCats.includes(category)) finalType = 'Equipment_Capital';
      else if (project_id) finalType = 'Project_Direct';
      else finalType = 'General_Business';
    }

    const vals = [
      id, orgId, client_id || null, project_id || null, vehicle_id || null, spent_by_id || null,
      expense_date, category, finalType, description || '', from_location || '',
      to_location || '', travel_mode || 'Car', trip_type || 'Round-Trip', dist,
      mileage, fuelPrice, calculatedFuel, finalAmount, currency || 'INR',
      exRate, baseAmount, billing_treatment || 'Client_Billable', 'Not_Invoiced',
      receipt_url || '', vendor_name || '', payment_method || 'UPI', notes || ''
    ];

    if (db.isPg) {
      await db.execute(
        `INSERT INTO expenses (id, organization_id, client_id, project_id, vehicle_id, spent_by_id,
           expense_date, category, expense_type, description, from_location,
           to_location, travel_mode, trip_type, distance_km, vehicle_mileage,
           fuel_price_per_liter, calculated_fuel_cost, amount, currency,
           exchange_rate, base_amount, billing_treatment, invoice_allocation_status,
           receipt_url, vendor_name, payment_method, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26,$27,$28)`,
        vals
      );
    } else {
      await db.execute(
        `INSERT INTO expenses (id, organization_id, client_id, project_id, vehicle_id, spent_by_id,
           expense_date, category, expense_type, description, from_location,
           to_location, travel_mode, trip_type, distance_km, vehicle_mileage,
           fuel_price_per_liter, calculated_fuel_cost, amount, currency,
           exchange_rate, base_amount, billing_treatment, invoice_allocation_status,
           receipt_url, vendor_name, payment_method, notes)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
        vals
      );
    }

    const created = await db.queryOne<any>('SELECT * FROM expenses WHERE id = $1', [id]);
    res.status(201).json(created);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

expensesRouter.put('/:id', async (req, res) => {
  try {
    const db = getAdapter();
    const orgId = req.user?.organizationId || 'org-fpv-default';
    const { id } = req.params;
    const current = await db.queryOne<any>(
      'SELECT * FROM expenses WHERE id = $1 AND organization_id = $2', [id, orgId]
    );
    if (!current) return res.status(404).json({ error: 'Expense not found' });
    if (current.invoice_id || current.invoice_allocation_status === 'Fully_Invoiced') {
      return res.status(409).json({ error: 'An expense already billed on an invoice cannot be edited.' });
    }

    const field = (name: string, existing: any) => req.body[name] === undefined ? existing : req.body[name];
    const nullableId = (name: string, existing: any) => {
      if (req.body[name] === undefined) return existing;
      return req.body[name] || null;
    };
    const finalAmount = req.body.amount === undefined ? Number(current.amount) : Number(req.body.amount);
    const exchangeRate = req.body.exchange_rate === undefined
      ? Number(current.exchange_rate)
      : Number(req.body.exchange_rate);
    const distance = req.body.distance_km === undefined ? Number(current.distance_km) : Number(req.body.distance_km);
    const mileage = req.body.vehicle_mileage === undefined ? Number(current.vehicle_mileage) : Number(req.body.vehicle_mileage);
    const fuelPrice = req.body.fuel_price_per_liter === undefined
      ? Number(current.fuel_price_per_liter)
      : Number(req.body.fuel_price_per_liter);
    if (!Number.isFinite(finalAmount) || finalAmount < 0 || !Number.isFinite(exchangeRate) || exchangeRate <= 0) {
      return res.status(400).json({ error: 'Enter a valid non-negative amount and positive exchange rate.' });
    }
    const category = field('category', current.category);
    const calculatedFuel = distance > 0 && mileage > 0 && fuelPrice > 0 && ['Petrol', 'Diesel'].includes(category)
      ? Math.round(((distance / mileage) * fuelPrice) * 100) / 100
      : 0;
    const currency = field('currency', current.currency);
    const baseAmount = Math.round(finalAmount * exchangeRate * 100) / 100;

    await db.execute(
      `UPDATE expenses SET
         client_id = $1, project_id = $2, vehicle_id = $3, spent_by_id = $4,
         expense_date = $5, category = $6, expense_type = $7, description = $8,
         from_location = $9, to_location = $10, travel_mode = $11, trip_type = $12,
         distance_km = $13, vehicle_mileage = $14, fuel_price_per_liter = $15,
         calculated_fuel_cost = $16, amount = $17, currency = $18,
         exchange_rate = $19, base_amount = $20, billing_treatment = $21,
         receipt_url = $22, vendor_name = $23, payment_method = $24, notes = $25,
         updated_at = datetime('now')
       WHERE id = $26 AND organization_id = $27`,
      [
        nullableId('client_id', current.client_id), nullableId('project_id', current.project_id),
        nullableId('vehicle_id', current.vehicle_id), nullableId('spent_by_id', current.spent_by_id),
        field('expense_date', current.expense_date), category, field('expense_type', current.expense_type),
        field('description', current.description), field('from_location', current.from_location),
        field('to_location', current.to_location), field('travel_mode', current.travel_mode),
        field('trip_type', current.trip_type), distance, mileage, fuelPrice, calculatedFuel,
        finalAmount, currency, exchangeRate, baseAmount, field('billing_treatment', current.billing_treatment),
        field('receipt_url', current.receipt_url), field('vendor_name', current.vendor_name),
        field('payment_method', current.payment_method), field('notes', current.notes), id, orgId
      ]
    );

    const updated = await db.queryOne<any>(
      'SELECT * FROM expenses WHERE id = $1 AND organization_id = $2', [id, orgId]
    );
    res.json(updated);
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

expensesRouter.delete('/:id', async (req, res) => {
  try {
    const db = getAdapter();
    const orgId = req.user?.organizationId || 'org-fpv-default';
    const { id } = req.params;
    const exp = await db.queryOne<any>(
      'SELECT * FROM expenses WHERE id = $1 AND organization_id = $2', [id, orgId]
    );
    if (!exp) return res.status(404).json({ error: 'Expense not found' });

    if (exp.invoice_allocation_status === 'Fully_Invoiced' || exp.invoice_id) {
      return res.status(409).json({ error: 'Cannot delete an expense that has already been billed on an invoice.' });
    }

    await db.execute('DELETE FROM expenses WHERE id = $1 AND organization_id = $2', [id, orgId]);
    res.json({ success: true });
  } catch (err: any) { res.status(500).json({ error: err.message }); }
});

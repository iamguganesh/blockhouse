# Blockhouse Stories municipal economy

Start a street at the northern highway. In Services → Utilities, place a water tower and a solar array within 7 m of that street. Select a site and tap Tier to change the size before building. Under Zones, drag from the sidewalk, then tap Zone. Residential, commercial, industrial and office lots are free. Owners build when demand, road access and both supplies are available. Tap the treasury for Budgets and Policies.

## Starter benchmark

One road tile is 2 m. The reproducible test uses a straight, flat road, no grants, no park premium, default budgets, no optional fees or paid policies, and no fare revenue.

| Purchase | Capital | Weekly base upkeep |
| --- | ---: | ---: |
| 35 asphalt tiles | ₹4,200 | ₹84 |
| Water tower | ₹1,400 | ₹28 |
| Solar array | ₹2,100 | ₹42 |
| Security post | ₹2,600 | ₹52 |
| Clinic | ₹4,300 | ₹86 |
| Fire station | ₹5,500 | ₹110 |
| Total | ₹20,100 | ₹402 |

The ₹25,125 starting treasury leaves ₹5,025 (20%). With twenty equal 2×2 level-one home lots, every occupied home yields ₹30.92 per week. Twelve, thirteen and fourteen occupied lots give weekly net flows of −₹30.96, −₹0.04 and +₹30.88. Break-even is 65.006% of the 80 cells. Different lot sizes, staffing, density, coverage and services change that threshold. The forecast is a snapshot at current occupancy, not a guarantee about the speed at which tenants arrive.

## Code and saved state

| Module | Responsibility |
| --- | --- |
| src/sim.js | createCity initializes a playable city. accrue runs once per clock hour. tick handles daily changes and closes each 30-day month. |
| src/economy.js | startEconomy, capitalCost, expansion, extend, operating, weekly, economyTick, develop and closeLedger. |
| src/grid.js | Rebuild road components on settlement. Cache road ID to component and position lookup in WeakMaps outside the save. |
| src/zone.js and src/frontage.js | Road-facing lots, demand, service checks and timed private construction. |
| src/purchases.js, src/main.js and src/land.js | Quotes, immediate debits, expansion, UI and sector purchases. |
| src/transit.js, src/river.js, src/dispatch.js and src/stories.js | Passenger fares, route capacity, emergency response speed and education seats. |
| economy.test.js | Repeatable simulation fixtures. Run node --test economy.test.js or node --test for all regressions. Build with npm run build. |

The browser starts with createCity() or calls startEconomy on a loaded save, then settle. The low-level fresh() fixture retains the prior ledger for legacy callers. Migration preserves existing balances and credits outstanding rent and shop sales once. Older infrastructure without recorded prices uses estimated replacement cost. Already prepaid lots keep their cancellation value. New zoning has no deposit or refund.

- City state holds money, objects, zones, lines, day, clock and statements. economy stores budget percentages, taxRate, policy flags, fees, fares, gross capital spending, the last settled stamp, fractional carry and monthly tax, fees, cost and fare totals.
- Public assets retain capital paid, level, modules, condition (cond), funding and, for plants, capacity and used. Road records include length (len), angle (a), surface, wide and tunnel flags.
- Each grid plot stores [x, z, angle, width, depth, roadId, legacyDeposit]. Private buildings store roadId, connected, missing, landValue, growth, stress, abandoned, level and either rental units or staff and job capacity.

## Calculation order

1. **Capital.** Round base price × terrain × road capacity factor × facility tier. Sample linear works about every metre. Flat sections cost 1×, river sections 2× and hill sections above elevation 1.25 cost 3×. A flyover costs 2×. Choosing Tunnel prices the whole road at 3×. Tunnels use the surface traffic graph and rendering. Four lanes cost 2.25×. A new facility costs 2^(tier−1) times base. Eligible repeat purchases retain the existing 5% price steps. An extension costs ceil(0.65 × original investment) and adds one level up to level three. A sector is paid once.
2. **Coverage.** Use working roads reachable from the highway. The highway itself carries no municipal utilities. Different streets must share a local link to share plants. Water and solar supply 7,200 L and 200 kWh per day respectively, multiplied by level and budget. Allocate in object order, pooling plants within a component. Each resident uses 120 L and 4 kWh daily. Empty homes reserve one resident equivalent. Workplaces reserve at least two or their staffed count. Apartments multiply demand by 1.5. A property must receive both supplies.
3. **Development.** A serviced private building at least 60% occupied or staffed for seven consecutive days gains a level, up to three. Apartments also need upgraded water and power at 100% funding or more, a stop on a working line within 30 m and a university within 50 m. Seven consecutive days of unmet requirements cause abandonment. Restoring service reopens recruitment and leasing. Rent is a household expense. Private rent and sales do not enter the treasury.
4. **Weekly assessment.** Occupied cells = lot cells × fraction leased or staffed. Disconnected, abandoned or ruined properties contribute zero. Tax = occupied cells × land value × density × 1.35^(level−1) × (5.50 + 2.23 × activity) × tax percentage / 100. Activity is 1 for housing, 1.2 for stores, 1.35 for industry and 1.6 for offices. Apartment density is 2.6, otherwise 1. Land value starts at 1, adds 0.20 near parks and 0.30 for estates, subtracts air exposure / 100 and bottoms out at 0.60. Income tax is modeled as a sector assessment. Optional service fees add ₹0.65 per occupied cell.
5. **Weekly costs.** Active public assets cost 2% of invested capital times funding. Budget sliders from 50% to 150% give 1% to 3% base upkeep and scale relevant output. Route and pier costs use transit funding. Conservation costs ₹22/week for 20% lower water use. Clean air costs ₹35/week and halves household air exposure. Add half the road upkeep times max(0, 1 − occupied cells / road tiles), plus half each plant's upkeep times max(0, 1 − 4 × used / capacity).
6. **Settlement.** Each distinct simulated hour adds (tax + fees − upkeep − sprawl − policies) / 168 to carry. Transfer the integer part to money and keep the fraction. Transit and ferry fares accrue per actual trip when enabled. Tolls and show receipts accrue on events. Month close archives operating totals without a second payment. Grants, capital transactions and incident costs are outside the recurring forecast.

#!/usr/bin/env python3
"""
FlexiNex site generator.

All page content lives in this file (PRODUCTS, PROJECTS, INDUSTRIES ...).
Run from the repo root:   python3 tools/build.py
It writes plain static HTML files (index.html, products/*.html, ...) and
assets/js/data.js. The output needs no build step to host.
"""
import json, os, html
from urllib.parse import quote_plus

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = html.escape

# ------------------------------------------------------------------ icons
I = {
 'erp':'<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
 'hrms':'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 'crm':'<path d="M3 12h4l3 7 4-14 3 7h4"/>',
 'asset':'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V4h8v3M3 12h18"/>',
 'ext':'<path d="M9 3h6v4a2 2 0 1 0 4 0V3h2v18H3V3h2v4a2 2 0 1 0 4 0z"/>',
 'arrow':'<path d="M7 17 17 7M8 7h9v9"/>',
 'right':'<path d="M5 12h14M13 6l6 6-6 6"/>',
 'left':'<path d="M19 12H5M11 6l-6 6 6 6"/>',
 'check':'<path d="M20 6 9 17l-5-5"/>',
 'x':'<path d="M6 6l12 12M18 6 6 18"/>',
 'chev':'<path d="m6 9 6 6 6-6"/>',
 'pin':'<path d="M12 21s-7-4.5-7-11a7 7 0 0 1 14 0c0 6.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
 'mail':'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
 'phone':'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/>',
 'people':'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5M16 4.5a3.5 3.5 0 0 1 0 7M18 14.8c2 .7 3.2 2.6 3.5 5.2"/>',
 'link':'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M7.3 11 16.7 6M7.3 13l9.4 5"/>',
 'tool':'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.6-.4-.4-2.6z"/>',
 'grow':'<path d="M3 20h18M6 16v-3M10 16V9M14 16v-5M18 16V5"/>',
 'db':'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
 'factory':'<path d="M2 20h20M4 20V10l5 3V10l5 3V6l6 4v10"/>',
 'bag':'<path d="M3 9h18l-2 11H5zM8 9V6a4 4 0 0 1 8 0v3"/>',
 'build':'<path d="M3 21V8l9-5 9 5v13M9 21v-6h6v6"/>',
 'brief':'<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5h6v2M3 13h18"/>',
 'store':'<path d="M4 10v10h16V10M3 4h18l-1 6H4z"/>',
 'school':'<path d="M2 9l10-5 10 5-10 5zM6 11v5c2 2 10 2 12 0v-5"/>',
 'ledger':'<path d="M4 4h12a4 4 0 0 1 4 4v12H8a4 4 0 0 1-4-4z"/><path d="M8 9h8M8 13h6"/>',
 'box':'<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
 'cart':'<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l3 12h11l2-8H6"/>',
 'invoice':'<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
 'gear':'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 'chart':'<path d="M4 19V5M4 19h16M8 15l3-4 3 2 5-6"/>',
 'clock':'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'cal':'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 'wallet':'<rect x="3" y="6" width="18" height="14" rx="2"/><path d="M16 13h2M3 10h18"/>',
 'user':'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 'doc':'<path d="M6 2h9l5 5v15H6z"/><path d="M14 2v6h6"/>',
 'bell':'<path d="M6 9a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10 21h4"/>',
 'target':'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 'funnel':'<path d="M3 4h18l-7 9v6l-4 2v-8z"/>',
 'tag':'<path d="M3 12V3h9l9 9-9 9z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
 'wrench':'<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.6-.4-.4-2.6z"/>',
 'shield':'<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
 'flow':'<rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="15" width="6" height="6" rx="1"/><path d="M9 6h4a2 2 0 0 1 2 2v7"/>',
 'plug':'<path d="M9 2v6M15 2v6M6 8h12v4a6 6 0 0 1-12 0zM12 18v4"/>',
 'scan':'<path d="M3 7V3h4M17 3h4v4M21 17v4h-4M7 21H3v-4M7 12h10"/>',
 'search':'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 'phone':'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M11 18.5h2"/>',
 'monitor':'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 'code':'<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
 'truck':'<path d="M2 6h11v10H2zM13 10h4l4 4v2h-8z"/><circle cx="6.5" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
 'globe':'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
}
def ic(name, w=None, sw='1.8'):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{I[name]}</svg>'

LOGO = lambda dark='#171a35', acc='#4f46e5': f'<svg viewBox="0 0 52 40" fill="none" aria-hidden="true"><rect x="0" y="22" width="16" height="16" rx="8" fill="{dark}"/><path d="M18 38 L34 6 Q36 2 40 2 L46 2 Q51 2 49 7 L35 36 Q34 38 31 38Z" fill="{dark}"/><path d="M30 20h14l-4 8H26z" fill="{acc}"/></svg>'

# ------------------------------------------------------------------ content
CONTACT = dict(
  address='Flat No. 2, Plot No. 1051, I Block, 35th Street, 18th Main Road, Anna Nagar, Chennai, Tamil Nadu 600040',
  email='sales@flexinextechnologies.com', phone1='+91 70922 03304', phone2='+91 98403 36165',
  tel1='+917092203304', tel2='+919840336165')
EMAIL_HTML = CONTACT['email'].replace('@', '@<wbr>')   # lets long addresses break after the @ on small screens

PRODUCTS = [
 dict(slug='erp', short='ERP', name='Enterprise Resource Planning', icon='erp', silk='violet',
  tag='Run the whole business on one ledger.',
  intro='Finance, inventory, purchase, sales and production in one connected system — so every number your team sees comes from the same source.',
  features=[
   ('Finance & accounts','General ledger, payables, receivables, bank reconciliation and GST-ready books.','ledger'),
   ('Inventory','Multi-location stock, batches, reorder levels and transfers between warehouses.','box'),
   ('Purchase','Indents, purchase orders, GRN and multi-level approvals with vendor history.','cart'),
   ('Sales & billing','Quotations, sales orders, dispatch and invoicing linked end to end.','invoice'),
   ('Production planning','Plan production against orders, stock and capacity, with BOMs and work orders.','cal'),
   ('Production costing','Material, labour and overhead cost for every job and product.','ledger'),
   ('Subcontracting','Send material to subcontractors and track what comes back, with charges.','flow'),
   ('Job work','Process customers\' material on job work with full in/out tracking and billing.','tool'),
   ('Quality control','Inspections at receipt, in process and before dispatch, with rejection tracking.','shield'),
   ('Reports & MIS','Role-based dashboards and the report formats your team already uses.','chart'),
   ('Approvals','Configurable approval chains for purchases, expenses and discounts.','shield'),
   ('Audit trail','Every change is logged with who made it and when.','search')],
  flow=[('Indent','Department raises a need','doc'),('Purchase order','Approved and sent to vendor','cart'),('Goods receipt','Stock checked into stores','box'),('Invoice','Matched to PO and GRN','invoice'),('Payment','Posted to the ledger','wallet')],
  benefits=[('One version of the truth','Sales, stores and accounts work from the same data, so month-end stops being a reconciliation exercise.'),('Live stock visibility','Know what is on hand, on order and committed across every location.'),('Faster decisions','Dashboards update as transactions happen — no waiting for spreadsheets.')],
  faqs=[('Can ERP be set up for our existing chart of accounts?','Yes. Masters such as your chart of accounts, items, customers and vendors are configured during implementation, and existing data can be migrated.'),('Does ERP work with HRMS and CRM?','Yes. Payroll from HRMS posts into ERP accounts, and CRM quotations convert directly into ERP sales orders — no re-entry.'),('Can we start with only accounts and inventory?','Yes. You can switch on the parts you need first and add purchase, production or other modules later.')],
  mini=dict(t='Sales Orders',s='This week',k=[('Orders','148'),('Value','₹62.4\u00a0L'),('Dispatched','91%')],rows=[('SO-2481 · Kumar Traders','Dispatched','g'),('SO-2480 · Apex Industries','Packing','v'),('SO-2479 · Sri Balaji Agencies','Invoice due','o'),('SO-2478 · Nova Retail','Dispatched','g')])),
 dict(slug='hrms', short='HRMS', name='Human Resource Management', icon='hrms', silk='plum', shift='.6',
  tag='People, attendance and payroll — connected.',
  intro='Hire-to-retire people management with attendance, leave and payroll built in, posting straight into your accounts.',
  features=[
   ('Employee records','One profile per employee with documents, history and reporting lines.','user'),
   ('Attendance','Shift rosters with biometric device integration and late-mark rules.','clock'),
   ('Leave management','Leave policies, balances and approval workflows per location.','cal'),
   ('Payroll','Salary structures, statutory deductions and payslips, posted to the ledger.','wallet'),
   ('Onboarding','Checklists and document collection for new joiners.','doc'),
   ('Self-service','Employees view payslips, apply for leave and update details.','people'),
   ('Reimbursements','Expense claims with approvals and payroll settlement.','invoice'),
   ('HR reports','Headcount, attrition, attendance and cost reports.','chart')],
  flow=[('Attendance','Captured from devices','clock'),('Leave & OT','Approved by managers','cal'),('Payroll run','Calculated with rules','wallet'),('Payslips','Shared with employees','doc'),('Accounts','Posted to ERP ledger','ledger')],
  benefits=[('No more payroll spreadsheets','Attendance, leave and overtime flow into payroll automatically.'),('Clear records','Every employee document and change in one place.'),('Less HR admin','Self-service removes routine requests from the HR desk.')],
  faqs=[('Can HRMS connect to our biometric devices?','Attendance can be brought in from supported biometric devices or imported files; we confirm your devices during scoping.'),('Does payroll post into accounts automatically?','Yes, when used with FlexiNex ERP the payroll journal posts to the ledger without re-entry.'),('Can we run different leave policies for different locations?','Yes. Policies, holidays and shifts can be set per location or employee group.')],
  mini=dict(t='Attendance',s='Today',k=[('Present','452'),('On leave','18'),('Late','9')],rows=[('Production — Shift A','98%','g'),('Stores & Logistics','94%','g'),('Sales — Field','Pending sync','v'),('Admin & Accounts','100%','g')])),
 dict(slug='crm', short='CRM', name='Customer Relationship Management', icon='crm', silk='indigo', shift='.3',
  tag='Every lead followed up. Every quote tracked.',
  intro='Capture every enquiry, schedule every follow-up and turn quotations into orders — with the full customer history in one view.',
  features=[
   ('Lead capture','Enquiries from website, phone, email and walk-ins in one list.','funnel'),
   ('Follow-ups','Reminders and task lists so no lead goes cold.','bell'),
   ('Quotations','Branded quotes that convert straight into sales orders.','invoice'),
   ('Pipeline','Stage-wise view of every opportunity and its value.','chart'),
   ('Customer 360°','Orders, invoices, payments and conversations together.','user'),
   ('Targets','Sales targets and achievement by person and region.','target'),
   ('Activity log','Calls, visits and meetings recorded against each account.','clock'),
   ('Reports','Conversion, source and team performance reports.','grow')],
  flow=[('Enquiry','Lead captured','funnel'),('Qualify','Assigned and contacted','user'),('Quotation','Sent and tracked','invoice'),('Order','Converted in ERP','cart'),('Repeat','Follow-up for next order','bell')],
  benefits=[('No lost enquiries','Every lead has an owner and a next step.'),('Faster quoting','Prices and items come from ERP masters.'),('Manager visibility','See the full funnel without chasing updates.')],
  faqs=[('Can CRM capture website enquiries?','Yes. Website forms can feed leads directly into CRM; we set this up during implementation.'),('Do quotations become sales orders?','Yes, with FlexiNex ERP an accepted quotation converts to a sales order in one step.'),('Can field sales use it?','Sales teams can log visits and follow-ups from their phones through the web interface.')],
  mini=dict(t='Pipeline',s='This quarter',k=[('Leads','920'),('Qualified','341'),('Won','64')],rows=[('Website enquiry · Machinery','New','v'),('Follow-up · Textiles client','Today','o'),('Quotation sent · Pharma','Negotiation','v'),('Order won · Auto components','Won','g')])),
 dict(slug='asset-management', short='Assets', name='Asset Management', icon='asset', silk='teal', shift='.8',
  tag='Know where every asset is — and what it needs.',
  intro='Track, assign, maintain and depreciate every asset across locations, from machines and vehicles to laptops and furniture.',
  features=[
   ('Asset register','Tag and classify every asset with location, owner and value.','tag'),
   ('Preventive maintenance','Planned servicing by calendar or usage, so machines stay running.','cal'),
   ('Breakdown maintenance','Log breakdowns, assign technicians and track downtime to closure.','wrench'),
   ('Machine maintenance history','Every service, repair and part used, on one timeline per machine.','clock'),
   ('Spare parts management','Spares stock, reorder levels and consumption per machine.','box'),
   ('Maintenance schedules','Calendar of upcoming jobs and AMC visits for every location.','bell'),
   ('Issue & return','Assign assets to staff, departments or sites and track returns.','people'),
   ('Depreciation','Automatic depreciation by method, posted to the books.','ledger'),
   ('Physical audit','Verification drives with tag scanning and variance reports.','scan'),
   ('Alerts','Warranty, insurance and renewal reminders before they lapse.','bell'),
   ('Transfers','Move assets between branches with approvals and history.','flow'),
   ('Reports','Asset value, utilisation and maintenance cost reports.','chart')],
  flow=[('Purchase','Asset added on receipt','cart'),('Tag','Registered and labelled','tag'),('Assign','Issued to user or site','user'),('Maintain','Service and AMC tracked','wrench'),('Depreciate','Posted to accounts','ledger')],
  benefits=[('No missing assets','Every item has a location and a custodian.'),('Planned maintenance','Service before breakdown, with costs recorded.'),('Accurate books','Depreciation calculated and posted automatically.')],
  faqs=[('Can we tag assets with barcodes or QR codes?','Yes. Assets can be labelled and looked up by tag during audits and transfers.'),('Does it calculate depreciation?','Yes, using the methods and rates you configure, and it posts to FlexiNex ERP accounts.'),('Can it track AMC contracts?','Yes. AMC and warranty dates are recorded with reminders before expiry.')],
  mini=dict(t='Asset Register',s='All locations',k=[('Assets','3,180'),('Assigned','2,904'),('AMC due','17')],rows=[('CNC Machine · Plant 2','In service','v'),('Laptop · Accounts team','Assigned','g'),('Forklift · Warehouse 1','AMC due','o'),('Generator · HQ','Active','g')])),
 dict(slug='enterprise-extensions', short='Extensions', name='Enterprise Extensions', icon='ext', silk='aurora', shift='.4',
  tag='Built around your trade, not a template.',
  intro='Custom modules, integrations and workflows that extend the FlexiNex platform for the way your business works.',
  features=[
   ('Custom modules','New screens and logic for processes unique to your trade.','gear'),
   ('Integrations','Connect banks, government portals, e-commerce and other tools.','plug'),
   ('Workflows','Multi-level approval chains with your own rules.','flow'),
   ('Custom reports','Report and print formats exactly as your team uses them.','doc'),
   ('Role-based access','Each user sees only the data they need.','shield'),
   ('Dashboards','KPI views designed for owners, managers and teams.','chart'),
   ('Data import','Bring in data from spreadsheets and older systems.','db'),
   ('Scales with you','Add users, branches and modules as you grow.','grow')],
  flow=[('Discover','We study your process','search'),('Scope','Agreed in writing','doc'),('Build','Developed on the core','gear'),('Test','Checked with your team','shield'),('Go live','Supported after launch','grow')],
  benefits=[('Fits your process','Software adapts to you, not the other way round.'),('One platform','Extensions share the same data as every other module.'),('Room to grow','Add capability without changing systems.')],
  faqs=[('Can you build a module that is specific to our industry?','Yes — that is what Enterprise Extensions are for. The scope is agreed before work starts.'),('Which systems can you integrate with?','We assess each integration during scoping; common examples are banks, government portals and e-commerce platforms.'),('Will extensions survive future updates?','Extensions are built on the FlexiNex core, so they keep working with the rest of the platform.')],
  mini=dict(t='Workflows',s='Configured',k=[('Workflows','24'),('Integrations','6'),('Reports','58')],rows=[('PO above ₹5L → MD approval','Active','g'),('E-invoice portal sync','Active','g'),('Custom dispatch report','Draft','v'),('Bank reconciliation feed','Scheduled','o')])),
]
LABELS = {'erp':'ERP','hrms':'HRMS','crm':'CRM','asset-management':'Asset Management','enterprise-extensions':'Enterprise Extensions'}
for p in PRODUCTS: p['url'] = f"products/{p['slug']}.html"; p['label'] = LABELS[p['slug']]

U = lambda i: f'https://images.unsplash.com/{i}?auto=format&fit=crop&w=1000&q=75'
PROJECTS = [
 dict(tag='Manufacturing',ind='manufacturing',title='Multi-plant ERP rollout',desc='Production, inventory and accounts unified across plants with live stock visibility.',mods=['ERP','Inventory','Production'],img=U('photo-1565793298595-6a879b1d9492'),c='#2a2550',
  challenge='Each plant kept its own stock and cost sheets, so consolidated numbers took days and rarely matched.',solution='A single ERP with plant-wise warehouses, BOM-based production and consolidated accounts updated in real time.'),
 dict(tag='Distribution',ind='distribution',title='Order-to-cash, end to end',desc='Quotes, orders, dispatch and invoicing connected for a regional distribution network.',mods=['ERP','CRM'],img=U('photo-1586528116311-ad8dd3c8310d'),c='#1f3a3a',
  challenge='Orders arrived by phone and WhatsApp, and dispatch and billing were handled in separate tools.',solution='CRM quotations converting to ERP sales orders, with dispatch tracking and automatic invoicing.'),
 dict(tag='Construction',ind='project-management',title='Site-wise job costing',desc='Material, labour and expenses tracked per site, with live cost against budget.',mods=['ERP','Assets'],img=U('photo-1541888946425-d81bb19240f5'),c='#4a2a1c',
  challenge='Project costs were only known after the job was finished, making overruns hard to control.',solution='Site-wise stores, material issue and labour costing with budget-versus-actual dashboards for every project.'),
 dict(tag='Services',ind='services',title='HRMS & payroll transformation',desc='Attendance, leave and payroll moved off spreadsheets and posted straight to the ledger.',mods=['HRMS','Payroll'],img=U('photo-1522071820081-009f0129c71c'),c='#2b2b3a',
  challenge='Payroll was prepared manually every month from attendance registers and leave forms.',solution='Device-based attendance, online leave approvals and rule-based payroll posting to accounts.'),
 dict(tag='Warehousing',ind='distribution',title='Multi-warehouse inventory',desc='Batch tracking, transfers and reorder levels across four warehouses.',mods=['ERP','Inventory'],img=U('photo-1553413077-190dd305871c'),c='#1c2a40',
  challenge='Stock-outs and excess stock existed at the same time because warehouses could not see each other.',solution='Central inventory with batch tracking, inter-warehouse transfers and automatic reorder alerts.'),
 dict(tag='Sales teams',ind='services',title='CRM for field sales',desc='Leads, visit reports and follow-ups in one view, with the full funnel for managers.',mods=['CRM'],img=U('photo-1556761175-5973dc0f32e7'),c='#3a2440',
  challenge='Managers had no view of field activity and many enquiries were never followed up.',solution='Lead assignment, follow-up reminders, visit logging and stage-wise pipeline reports.'),
 dict(tag='Enterprise',ind='manufacturing',title='Custom approvals & integrations',desc='Tailored approval chains and integrations, built as extensions on the core platform.',mods=['Extensions','ERP'],img=U('photo-1497366216548-37526070297c'),c='#202530',
  challenge='Purchase approvals depended on email chains and data was re-typed into portals.',solution='Value-based approval workflows and integrations that push data to external portals automatically.'),
 dict(tag='Institutions',ind='education',title='Connected HR & asset suite',desc='Staff records and campus asset registers on a single shared database.',mods=['HRMS','Assets'],img=U('photo-1600880292203-757bb62b4baf'),c='#2a2030',
  challenge='Staff data and equipment registers were spread across campuses in different formats.',solution='Central HRMS with campus-wise asset registers, transfers and physical audit tools.'),
]

for n, pr in enumerate(PROJECTS): pr['art'] = f'assets/img/art/project-{n+1}.svg'

INDUSTRIES = [
 dict(id='manufacturing',name='Manufacturing',icon='factory',short='Shop-floor visibility, BOM revisions, lot traceability, yield and machine capacity.',
  intro='Manufacturers need to see what is happening on the floor while it happens. FlexiNex connects production, inventory, quality and costing so planners, supervisors and finance work from the same live picture — across plants and product lines.',
  caps=[('Shop-floor visibility','Live status of every work order, operation and machine, so supervisors see delays as they happen.','scan'),
        ('BOM & revisions','Multi-level bills of material with revision control, so every order is built to the right version.','flow'),
        ('Lot genealogy & traceability','Trace each finished lot back to its raw-material batches and forward to the customer.','link'),
        ('Yield optimisation','Compare planned and actual consumption, scrap and output to find and fix losses.','grow'),
        ('Machine capacity planning','Schedule work against real machine and shift capacity to avoid bottlenecks.','gear'),
        ('Plant-wise costing','Material, labour and overhead costs per order, product and plant, posted to accounts.','ledger')],
  chal=['No live view of work orders and machines on the floor','Wrong BOM versions reaching production','Lots that cannot be traced back to raw-material batches','Hidden scrap and yield losses','Overloaded machines and missed delivery dates'],
  solv=['Shop-floor dashboards updated as work is booked','Revision-controlled BOMs linked to every order','Lot genealogy from supplier batch to customer dispatch','Planned vs actual yield and scrap tracking','Capacity-based scheduling by machine and shift'],mods=['erp','hrms','asset-management']),
 dict(id='retail',name='Retail & e-Commerce',icon='store',short='Stores, online orders, inventory, billing and customers on one platform.',
  chal=['Stock levels inaccurate across outlets and channels','Stores, online and wholesale on separate systems','Stock-outs, excess stock and slow movers','Slow order processing and fulfilment'],
  solv=['Centralised inventory with barcode and batch tracking','Integrated retail, wholesale and online sales','E-commerce order management and returns','Procurement, customer credit and accounts connected'],mods=['erp','crm']),
 dict(id='distribution',name='Trading & Distribution',icon='bag',short='Purchasing, multi-warehouse stock, pricing, orders, dispatch and accounts.',
  chal=['Stock levels inaccurate across warehouses and branches','Inconsistent pricing, discounts and margins','Slow processing of large order volumes','Credit limits and overdue payments hard to track'],
  solv=['Multi-warehouse inventory with batch and serial tracking','Customer-specific pricing, discounts and credit limits','Enquiry-to-invoice sales and dispatch management','Product, customer and branch-wise MIS'],mods=['erp','crm']),
 dict(id='project-management',name='Project Management',icon='build',short='Planning, budgets, resources, materials, billing and project profitability.',
  chal=['Budgets hard to monitor against actual spend','Materials not available when projects need them','Little visibility into progress and delays','No consolidated view of project profitability'],
  solv=['Project planning, timelines and responsibilities','Budgets and project-wise cost control','Material planning and issues against projects','Project billing, MIS and profitability analysis'],mods=['erp','asset-management','hrms']),
 dict(id='automotive',name='Automotive & Auto Components',icon='gear',short='Production, inventory, quality, traceability and supplier management for auto parts makers.',
  chal=['Large component and finished-goods variety across locations','Production schedules and BOM materials hard to coordinate','Batch and serial traceability hard to maintain','Little visibility into manufacturing costs'],
  solv=['Inventory with batch and serial tracking','Production planning, BOM and material consumption','Quality inspection and traceability records','Manufacturing cost, MIS and profitability'],mods=['erp','asset-management','hrms']),
 dict(id='logistics',name='Logistics & Supply Chain',icon='truck',short='Warehouses, orders, dispatch and freight costs from procurement to delivery.',
  chal=['Stock movement across warehouses hard to track','Shipments, dispatches and deliveries hard to coordinate','Little visibility of freight and vehicle costs','No consolidated view of operations and profit'],
  solv=['Multi-warehouse inventory and stock movement','Order, dispatch and delivery documentation','Transportation and freight cost tracking','Finance and MIS connected to operations'],mods=['erp','crm']),
 dict(id='web-mobility',name='Web Development & Mobility',icon='phone',svc=True,short='Mobile apps, websites, custom web applications, integrations and ongoing support.',
  chal=['Mobile application development','Website design & development','Custom web application development','API & system integration','Application maintenance & support'],
  solv=['Business-focused approach','Customised development','Seamless integration with your systems','Continued support beyond go-live'],mods=[])
]

WHY = [
 ('Direct access','Speak to the people who build your system — no call-centre layers, no tickets lost in a queue.','people'),
 ('Connected platform','ERP, HRMS, CRM and assets share one database — one version of the truth across every department.','link'),
 ('Tailored to your trade','Your documents, approval chains and reports, configured around how you already operate.','tool'),
 ('Start small, scale freely','Begin with one module and add more as you grow — without migrating to a new system.','grow')]

STEPS = [
 ('Scope','We agree the scope in writing before work begins, so there are no surprises later.'),
 ('Customise','Modules are shaped around your processes, documents and approval flows.'),
 ('Implement','Data migration, hands-on training and a carefully planned go-live for every team.'),
 ('Support & improve','We stay close after go-live and refine the system with you, cycle after cycle.')]

PRINCIPLES = [
 ('Flexibility','Software that bends to your process — configured, extended and adjusted as you change.','tool'),
 ('Customer focus','We stay close after go-live, because the real work starts when your team uses the system.','people'),
 ('Clarity','Scope, timelines and responsibilities are agreed before any work starts.','search'),
 ('Continuous improvement','Every cycle, we review how the system is used and make it better with you.','grow')]

BOXES = [('Production', 'erp', 'gear', 'ERP · Manufacturing', ['Planning', 'Costing', 'Subcontracting', 'Job work', 'Quality']), ('Maintenance Management', 'asset-management', 'wrench', 'Asset Management', ['Preventive maintenance', 'Breakdown maintenance', 'Machine maintenance history', 'Spare parts management', 'Maintenance schedules']), ('Attendance &amp; Payroll', 'hrms', 'clock', 'HRMS', ['Shifts &amp; biometric attendance', 'Leave &amp; overtime', 'Payroll processing', 'Statutory deductions', 'Payslips &amp; self-service'])]

FAQ_HOME = [
 ('Can we start with just one module?','Yes. Most clients start with the module they need most — often ERP or HRMS — and switch on others later. Every module shares the same database, so nothing has to be migrated again.'),
 ('Do the modules really share data?','Yes. Payroll from HRMS posts into ERP accounts, CRM quotations become ERP sales orders, and assets depreciate straight into the books.'),
 ('Can FlexiNex be customised for our industry?','Yes. Setup is tailored to your trade, and Enterprise Extensions cover processes that need custom modules, workflows or integrations.'),
 ('What happens after go-live?','We stay close. Support and continuous improvement are part of how we work — you speak directly to the team that built your system.'),
 ('How do we get started?','Book a demo. We will understand your process, show FlexiNex working on similar workflows, and agree the scope in writing before any work begins.')]

DATA_JS = {
 'products':[dict(slug=p['slug'],short=p['short'],name=p['name'],intro=p['intro'],url=p['url'],features=[[f[0],f[1]] for f in p['features']],mini=dict(t=p['mini']['t'],s=p['mini']['s'],k=p['mini']['k'],rows=p['mini']['rows'])) for p in PRODUCTS],
 'projects':PROJECTS,
 'industries':[dict(id=i['id'],name=i['name']) for i in INDUSTRIES],
}

# ------------------------------------------------------------------ layout
NAV = [('Products','products.html'),('Industries','industries.html'),('Projects','projects.html'),('About us','about.html'),('Contact','contact.html')]

def ind_href(i):
    return f'~/industries/{i["id"]}/'

def btn(label, href, cls=''):
    return f'<a href="{href}" class="btn {cls}"><span class="l">{label}</span><span class="a">{ic("arrow", sw="2.2")}</span></a>'

def tlink(label, href):
    return f'<a href="{href}" class="tlink">{label} {ic("right", sw="2")}</a>'

def page(path, title, desc, body, current='', extra_head=''):
    depth = path.count('/')
    R = '../' * depth
    fix = lambda s: s.replace('href="~/', f'href="{R}').replace('src="~/', f'src="{R}').replace("url('~/", f"url('{R}")
    prod_links = ''.join(f'<a href="~/{p["url"]}"><span class="ic">{ic(p["icon"])}</span><span><b>{p["label"]}</b><span>{E(p["tag"])}</span></span></a>' for p in PRODUCTS)
    ind_links = ''.join(f'<a href="{ind_href(i)}"><span class="ic">{ic(i["icon"])}</span><span><b>{i["name"]}</b><span>{E(i["short"])}</span></span></a>' for i in INDUSTRIES)
    menu = ''
    for label, href in NAV:
        cur = ' cur' if current == href else ''
        if label == 'Products':
            menu += f'''<li><a href="~/{href}" class="{cur.strip()}">Products {ic("chev", sw="2")}</a>
        <div class="mega"><div class="mega-list">{prod_links}</div>
          <div class="mega-feat"><div><span class="eyebrow" style="color:#c7d2fe">Platform</span><h4>One connected platform</h4><p>Every module shares the same data from day one. Start with one, add the rest as you grow.</p></div>{tlink("Compare all products","~/products.html")}</div></div></li>'''
        elif label == 'Industries':
            menu += f'<li><a href="~/{href}" class="{cur.strip()}">Industries {ic("chev", sw="2")}</a><div class="mega sm"><div class="mega-list">{ind_links}<a href="~/industries.html"><span class="ic">{ic("right")}</span><span><b>All industries</b><span>See how we fit your trade</span></span></a></div></div></li>'
        else:
            menu += f'<li><a href="~/{href}" class="{cur.strip()}">{label}</a></li>'
    drawer = ''.join(f'<a class="big" href="~/{h}">{l} {ic("right", sw="1.6")}</a>' for l, h in NAV)
    drawer_subs = ''.join(f'<a href="~/{p["url"]}">{p["short"]}</a>' for p in PRODUCTS)
    footer_prod = ''.join(f'<li><a href="~/{p["url"]}">{p["name"] if p["slug"]!="erp" else "ERP"}</a></li>' for p in PRODUCTS)
    footer_ind = ''.join(f'<li><a href="{ind_href(i)}">{i["name"]}</a></li>' for i in INDUSTRIES)
    doc = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title>
<meta name="claude:search" content="A corporate website for an ERP software company with a violet silk-ribbon banner, product pages for ERP, HRMS, CRM and asset management, an interactive 3D module model, sideways-scrolling project cards and a demo request form. It resembles a modern B2B SaaS marketing site.">
<meta name="description" content="{E(desc)}">
<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="{E(title)}">
<meta property="og:description" content="{E(desc)}">
<meta property="og:type" content="website">
<link rel="icon" href="~/assets/img/brand/favicon-64.png" type="image/png">
<link rel="apple-touch-icon" href="~/assets/img/brand/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="~/assets/css/style.css">
{extra_head}
</head>
<body>
<a href="#main" class="sr">Skip to content</a>
<div class="veil" aria-hidden="true"><i></i><i></i><img src="~/assets/img/brand/flexinex-logo-white.png" alt="" width="200" height="64"></div>
<div class="progress" aria-hidden="true"></div>

<header class="nav">
  <div class="wide">
    <a href="~/index.html" class="brand" aria-label="FlexiNex Technologies home"><img src="~/assets/img/brand/flexinex-logo.png" alt="FlexiNex Technologies" class="logo" width="155" height="50"></a>
    <nav aria-label="Main"><ul class="menu">{menu}</ul></nav>
    <div class="nav-r">
      {btn("Book a demo","~/contact.html","sm")}
      <button class="burger" aria-label="Menu" aria-expanded="false"><i></i><i></i></button>
    </div>
  </div>
</header>
<div class="drawer" aria-label="Menu">
  {drawer}
  <div class="subs">{drawer_subs}</div>
  <div style="margin-top:20px">{btn("Book a demo","~/contact.html")}</div>
  <div class="dfoot"><span>{EMAIL_HTML}</span><span>{CONTACT["phone1"]} · {CONTACT["phone2"]}</span></div>
</div>

<main id="main">
{body}
</main>

<footer>
  <div class="wrap">
    <div class="foot-cta r">
      <h3>Ready to see FlexiNex running on your processes?</h3>
      <div class="btns">{btn("Book a demo","~/contact.html")}<a href="~/products.html" class="btn-o">Explore products</a></div>
    </div>
    <div class="fgrid">
      <div><a href="~/index.html" class="brand"><img src="~/assets/img/brand/flexinex-logo-full.png" alt="FlexiNex Technologies — Flexible Technology. Smarter Technology." class="logo-full" width="252" height="90"></a>
        <p class="f-tag">Flexible solutions. Smarter technology.</p><p>We build connected business solutions that bring ERP, HRMS, CRM and Asset Management together to help growing businesses operate smarter, work more efficiently and stay in control.</p><p class="f-more">Our commitment goes beyond implementation. We work alongside our clients with the technology, expertise and continued support they need to adapt, grow and succeed.</p></div>
      <div><h6>Products</h6><ul>{footer_prod}</ul></div>
      <div><h6>Industries</h6><ul>{footer_ind}</ul></div>
      <div><h6>Company</h6><ul><li><a href="~/about.html">About us</a></li><li><a href="~/projects.html">Projects</a></li><li><a href="~/about.html#process">How we work</a></li><li><a href="~/contact.html">Contact</a></li></ul></div>
      <div><h6>Contact</h6><ul><li><a href="mailto:{CONTACT["email"]}">{EMAIL_HTML}</a></li><li><a href="tel:{CONTACT["tel1"]}">{CONTACT["phone1"]}</a></li><li><a href="tel:{CONTACT["tel2"]}">{CONTACT["phone2"]}</a></li><li><a href="~/contact.html#visit">{CONTACT["address"]}</a></li></ul></div>
    </div>
    <div class="foot-wave" aria-hidden="true"><div class="wave-gl" data-wave></div><div class="wordmark">FLEXINEX</div></div>
    <div class="fbot"><span>© <span data-year>2026</span> FlexiNex Technologies. All rights reserved.</span><a href="#main" class="to-top">Back to top ↑</a></div>
  </div>
</footer>

<script src="~/assets/js/config.js"></script>
<script src="~/assets/js/data.js"></script>
<script src="~/assets/vendor/lenis.min.js"></script>
<script src="~/assets/js/main.js"></script>
<script type="module" src="~/assets/js/scenes.js"></script>
</body>
</html>
'''
    out = os.path.join(ROOT, path)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    with open(out, 'w', encoding='utf-8') as f:
        f.write(fix(doc))

# ------------------------------------------------------------------ shared blocks
def page_hero(crumbs, eyebrow, title, lead, ctas, side='', silk='violet', shift='0', short=False, art='', accent=None):
    accent = f' data-accent-from="{accent}"' if accent is not None else ''
    cr = ' <span>/</span> '.join([f'<a href="{h}">{l}</a>' for l, h in crumbs[:-1]] + [f'<span aria-current="page">{crumbs[-1][0]}</span>'])
    return f'''<div class="ph-wrap"><section class="ph{' short' if short else ''} on-dark" data-enter>
  <canvas class="gl" data-silk="{silk}" data-shift="{shift}"></canvas>
  {f'<div class="ph-art" data-glass="{art}" aria-hidden="true"></div>' if art else ''}
  <div class="inner">
    <div>
      <nav class="crumbs lift" aria-label="Breadcrumb">{cr}</nav>
      <span class="eyebrow lift">{eyebrow}</span>
      <h1 class="split{' long' if len(title) > 60 else ''}" style="margin-top:1.1rem"{accent}>{title}</h1>
      <p class="lead lift">{lead}</p>
      <div class="btns lift">{ctas}</div>
    </div>
    {f'<div class="ph-side lift">{side}</div>' if side else ''}
  </div>
</section></div>'''

def faq_block(items, title='Questions, answered.', eyebrow='FAQ', dark=False):
    qs = ''.join(f'<div class="qa{" open" if i==0 else ""}"><button aria-expanded="{"true" if i==0 else "false"}">{E(q)}<span class="pm"></span></button><div class="ans"><div><p>{E(a)}</p></div></div></div>' for i,(q,a) in enumerate(items))
    return f'''<section class="sec{' dark' if dark else ''}"><div class="wrap faq">
  <div><span class="eyebrow r">{eyebrow}</span><h2 class="h2 r">{title}</h2><p class="lead r">Can't find what you're looking for? <a href="~/contact.html" class="tlink">Ask the team {ic("right", sw="2")}</a></p></div>
  <div class="faq-list r">{qs}</div></div></section>'''

def cta_band(title='See FlexiNex running on your processes.', lead='A 30-minute walkthrough with the team that builds it. We map your workflow and show you exactly how it fits.', mods=''):
    href = '~/contact.html' + (f'?modules={mods}' if mods else '')
    return f'''<section class="sec-sm"><div class="cta-card r-clip">
  <canvas class="gl" data-silk="violet" data-shift=".5"></canvas>
  <div><span class="eyebrow" style="color:#c7d2fe">Book a demo</span><h2>{title}</h2><p class="lead">{lead}</p></div>
  <div class="side">{btn("Book a demo", href, "light")}<small>Or call {CONTACT["phone1"]} · {CONTACT["phone2"]}</small></div>
</div></section>'''

def steps_block(white=True):
    st = ''.join(f'<div class="step r"><span class="n">{i+1:02d}</span><h3>{t}</h3><p>{d}</p></div>' for i,(t,d) in enumerate(STEPS))
    return f'''<section class="sec{' white' if white else ''}" id="process"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">How we work</span><h2 class="h2 r">From first conversation to go-live — and beyond.</h2></div><p class="lead r">A clear, four-step implementation. You always know what happens next and who is responsible.</p></div>
  <div class="steps"><div class="track"><i></i></div>{st}</div></div></section>'''

def why_block():
    it = ''.join(f'<div class="wi r"><span class="n">{i+1:02d}</span><div><h3>{t}</h3><p>{d}</p></div><span class="ic">{ic(k)}</span></div>' for i,(t,d,k) in enumerate(WHY))
    return f'''<section class="sec"><div class="wrap why">
  <div class="why-l"><span class="eyebrow r">Why FlexiNex</span><h2 class="h2 r">Built with you, not just for you.</h2><p class="lead r">A focused Chennai team. You work directly with the people who design, build and support your system.</p><div class="r" style="margin-top:2rem">{btn("Talk to the team","~/contact.html","sm")}</div></div>
  <div class="why-list">{it}</div></div></section>'''

def proj_card(i, p, grid=False):
    extra = f' data-ind="{p["ind"]}" data-mods="{",".join(m.lower() for m in p["mods"])}"' if grid else ''
    return f'''<button class="pc" type="button" data-project="{i}"{extra} style="background-color:{p["c"]}" aria-label="Open project: {E(p["title"])}">
  <span class="img" style="background-image:url('{p["img"]}'),url('~/{p["art"]}')"></span>
  <span class="top"><span class="tag">{p["tag"]}</span><span class="no">{i+1:02d}</span></span>
  <span><h3>{p["title"]}</h3><p>{p["desc"]}</p><span class="mods">{''.join(f"<span>{m}</span>" for m in p["mods"])}</span></span>
  <span class="go">{ic("right", sw="2.2")}</span></button>'''

MODAL = f'''<div class="modal" id="modal" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Project details"><div class="bg"></div>
  <div class="box"><button class="x" aria-label="Close">{ic("x", sw="2")}</button><div class="mimg"></div><div class="mbody"></div></div></div>'''

# ------------------------------------------------------------------ HOME
# ------------------------------------------------------------------ CLIENT LOGOS (home, under the hero)
# Logos live in assets/img/clients/ as one-colour transparent PNGs (160px tall).
CLIENTS = [('bright-metal-finishers','Bright Metal Finishers'),('dmw','DMW'),('tharagai','Tharagai Readymades'),
 ('sal','Scientific Agriculture Laboratory'),('indotech','Indotech Metals'),('sieg','SIEG'),('eau-chemical','Eau Chemical'),
 ('lakshmi-vacuum','Lakshmi Vacuum'),('hypertech','Hypertech Solutions'),('evergreen-agri-farm','Evergreen Agri Farm'),
 ('hi-tech-tin-containers','Hi Tech Tin Containers'),('bright-electro-process','Bright Electro Process'),('alfa-marine','AL-FA Inc Marine'),
 ('lohan-rajo','Lohan Rajo'),('rj-enterprise','RJ Enterprise'),('sivaga','Sivaga Technologies')]

def client_logo(slug, name, hidden=False):
    # Optical sizing: every logo gets the same visual area, capped in height and width,
    # so wide wordmarks and square marks look equally weighted.
    from PIL import Image
    w0, h0 = Image.open(os.path.join(ROOT, 'assets/img/clients', slug + '.png')).size
    r = w0 / h0; area = 3900
    w = (area * r) ** .5; h = w / r
    if h > 50: h = 50; w = h * r
    if w > 168: w = 168; h = w / r
    alt = '' if hidden else E(name)
    li = '<li aria-hidden="true">' if hidden else '<li>'
    return f'{li}<img src="~/assets/img/clients/{slug}.png" alt="{alt}" width="{round(w)}" height="{round(h)}" loading="lazy" decoding="async"></li>'

def clients_strip():
    a = ''.join(client_logo(s, n) for s, n in CLIENTS)
    b = ''.join(client_logo(s, n, True) for s, n in CLIENTS)
    return f'''<section class="clients" aria-label="Our clients"><div class="wrap"><p class="clients-t">Trusted by growing businesses</p></div>
<div class="marquee"><ul class="mq-track">{a}{b}</ul></div></section>'''

def home():
    dash = f'''<div class="laptop" id="laptop"><div class="rise"><div class="bezel"><div class="screen" id="screen"><div class="screen-in" id="screenIn">
  <div class="d-mac"><b>FlexiNex</b><span>File</span><span>Edit</span><span>View</span><span>Go</span><span>Window</span><span>Help</span><div class="r"><span id="macDate">Mon Dec 14</span><span id="macTime">9:41 AM</span></div></div>
  <div class="d-head"><div class="lg"><img src="~/assets/img/brand/flexinex-logo-white.png" alt="" height="38"></div>Organization: <span class="d-sel">Your Company Pvt. Ltd.</span> Module: <span class="d-sel">ERP</span><div class="d-search">Search orders, items, employees…</div><div class="ic"><span>?</span><span class="d-av">FN</span></div></div>
  <div class="d-body"><div class="d-rail"><span class="on"></span><span></span><span></span><span></span></div><div>
    <div class="d-tabs"><span>Home</span><span class="on" data-v="0">Business Dashboard</span><span data-v="1">Sales Orders</span><span data-v="2">Payroll</span><span>Assets</span></div>
    <div class="d-area">
      <div class="d-filters"><label>Branch <em>Chennai — HQ ▾</em></label><label>Period <em>Apr 2026 – Mar 2027 ▾</em></label><label>Owner <em>Finance Team</em></label><label>Last sync <em>2 min ago</em></label><label>Currency <em>INR</em></label></div>
      <div class="d-kpis">{''.join('<div class="d-k" data-k><small>—</small><div class="v">—</div><div class="sub">—</div></div>' for _ in range(6))}
        <div class="d-k"><h6>Awaiting Approval</h6><div class="ln">Purchase orders <b>6</b></div><div class="ln">Leave requests <b>4</b></div><div class="ln">Expense claims <b>3</b></div><div class="ln">Asset transfers <b>2</b></div></div></div>
      <div class="d-row">
        <div class="d-p"><h6>Revenue vs Expenses <span>Monthly · ₹ Lakhs</span></h6>
          <svg viewBox="0 0 600 200" preserveAspectRatio="none" style="flex:1;width:100%"><g stroke="#f0f0f4"><line x1="0" y1="40" x2="600" y2="40"/><line x1="0" y1="90" x2="600" y2="90"/><line x1="0" y1="140" x2="600" y2="140"/></g>
          <defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#4f46e5" stop-opacity=".18"/><stop offset="1" stop-color="#4f46e5" stop-opacity="0"/></linearGradient></defs>
          <path d="M0 150 C50 140 70 120 110 118 S170 130 210 104 S280 80 320 86 S400 64 440 58 S520 40 600 30 L600 200 L0 200Z" fill="url(#ga)"/>
          <path class="d-line" d="M0 150 C50 140 70 120 110 118 S170 130 210 104 S280 80 320 86 S400 64 440 58 S520 40 600 30" fill="none" stroke="#4f46e5" stroke-width="2.5"/>
          <path class="d-line" d="M0 170 C60 166 90 158 130 156 S200 150 240 140 S310 136 350 128 S430 122 470 112 S540 108 600 100" fill="none" stroke="#dc143c" stroke-width="2.5"/></svg></div>
        <div class="d-p"><h6><span style="color:#171a35;font-weight:600;font-size:14px" id="dBarsT">Stock by warehouse</span><span>%</span></h6><div id="dBars"></div></div>
        <div class="d-p"><h6>Recent activity <span>Today</span></h6><table class="d-tbl">
          <tr><td>SO-2481 · Sales order</td><td><span class="st g">Dispatched</span></td></tr><tr><td>PO-1177 · Raw material</td><td><span class="st v">Approval</span></td></tr>
          <tr><td>GRN-0932 · Stores</td><td><span class="st g">Posted</span></td></tr><tr><td>INV-5520 · Customer</td><td><span class="st o">Due today</span></td></tr><tr><td>LV-0211 · Leave</td><td><span class="st v">Review</span></td></tr></table></div>
      </div></div></div></div></div></div></div></div></div>'''

    facts = f'''<section class="sec-sm" style="padding-bottom:0"><div class="wrap"><div class="facts">
  <div class="fact r"><span class="n" data-count="5">5</span><p><b>Connected modules</b></p></div>
  <div class="fact r"><span class="n" data-count="1">1</span><p><b>Unified database</b></p></div>
  <div class="fact r"><span class="n wd">Flexible</span><p><b>Built around your business</b></p></div>
  <div class="fact r"><span class="n wd">Scalable</span><p><b>Ready for what's next</b></p></div>
</div></div></section>'''

    conn_mods = PRODUCTS[:4]
    conn_items = ''.join(f'''<div class="conn-item" role="button" tabindex="0" aria-expanded="false"><span class="ic">{ic(p["icon"])}</span><div><h4>{p["label"]}</h4><p>{E(p["tag"])} <a href="{p["url"]}" class="tlink" style="font-size:.88rem">Explore</a></p></div><span class="ar">{ic("right", sw="2")}</span></div>''' for p in conn_mods)
    labels = json.dumps(['ERP','HRMS','CRM','Asset Management'])
    conn = f'''<section class="sec"><div class="wrap conn">
  <div><span class="eyebrow r">One connected platform</span><h2 class="h2 r">Every department, one source of truth.</h2>
    <p class="lead r">When finance, people, sales and assets share the same data, your team stops reconciling spreadsheets and starts running the business. Click a module to see how its data connects.</p>
    <div class="conn-list r">{conn_items}</div></div>
  <div class="net-wrap r"><div class="flow2d" data-flow aria-label="How FlexiNex modules share one database">
    <svg class="f-lines" aria-hidden="true"></svg>
    <button type="button" class="f-card f0" data-i="0"><span class="f-ic">{ic("erp")}</span><span class="f-tx"><b>ERP</b><span>Finance, stock &amp; sales</span></span><span class="f-st"><i></i><em>In sync</em></span></button><button type="button" class="f-card f1" data-i="1"><span class="f-ic">{ic("hrms")}</span><span class="f-tx"><b>HRMS</b><span>People, attendance &amp; payroll</span></span><span class="f-st"><i></i><em>In sync</em></span></button><button type="button" class="f-card f2" data-i="2"><span class="f-ic">{ic("crm")}</span><span class="f-tx"><b>CRM</b><span>Leads, follow-ups &amp; quotes</span></span><span class="f-st"><i></i><em>In sync</em></span></button><button type="button" class="f-card f3" data-i="3"><span class="f-ic">{ic("asset")}</span><span class="f-tx"><b>Asset Management</b><span>Assets, AMC &amp; depreciation</span></span><span class="f-st"><i></i><em>In sync</em></span></button>
    <div class="f-hub"><span class="f-hic"><span class="f-ring"></span><span class="f-ring r2"></span>{ic("db")}</span><b>Unified database</b><span>One source of truth</span></div>
  </div></div>
</div></section>'''

    products = f'''<section class="sec paper" id="products"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Products</span><h2 class="h2 r" style="max-width:22ch">One Integrated Business Platform. Complete Operational Control.</h2></div>
    <p class="lead r">Manage your entire business with integrated ERP, Manufacturing, HRMS, CRM and Asset Management solutions.</p></div>
  <div class="ptabs r" id="ptabs" role="tablist" aria-label="Products"></div>
  <div class="pstage r"><div class="pcopy" id="pcopy" role="tabpanel"></div><div class="pvis"><div class="mini" id="pmini"></div><div class="chip-float"><i></i>Synced across all modules</div></div></div>
  <div class="pboxes">{''.join(f'<article class="pbox r"><div class="pb-h"><span class="ic">{ic(k)}</span><div><small>{tag}</small><h3>{t}</h3></div></div><ul>{"".join(f"<li>{ic('check', sw='2.4')}{x}</li>" for x in pts)}</ul><a href="~/products/{slug}.html#features" class="tlink">Explore {t.split(" ")[0]} {ic("right", sw="2")}</a></article>' for t,slug,k,tag,pts in BOXES)}</div>
</div></section>'''

    NEEDS = [('Accounts, GST & billing','Ledgers, invoices, receivables','erp'),('Stock & warehouses','Inventory, transfers, reorder','erp'),
             ('Purchase & vendors','POs, GRN, approvals','erp'),('Attendance & payroll','Shifts, leave, salaries','hrms'),
             ('Leads & follow-ups','Enquiries, quotes, pipeline','crm'),('Machines, IT & vehicles','Tracking, AMC, depreciation','asset-management'),
             ('Custom approvals','Your own workflow rules','enterprise-extensions'),('Integrations','Banks, portals, other tools','enterprise-extensions')]
    needs = ''.join(f'<button class="need" type="button" aria-pressed="false" data-mods="{m}"><span class="box">{ic("check", sw="3")}</span><span><b>{t}</b><span>{d}</span></span></button>' for t,d,m in NEEDS)
    rmods = ''.join(f'<div class="rmod" data-m="{p["slug"]}"><span class="ic">{ic(p["icon"])}</span><b>{p["name"] if p["slug"]!="erp" else "ERP"}</b><em>Recommended</em></div>' for p in PRODUCTS)
    builder = f'''<section class="sec"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Build your stack</span><h2 class="h2 r">What does your team need to manage?</h2></div><p class="lead r">Select everything that applies. We'll show which modules cover it — then book a demo of exactly that.</p></div>
  <div class="builder"><div class="needs r">{needs}</div>
    <div class="result r"><canvas class="gl" data-aurora aria-hidden="true"></canvas><span class="eyebrow" style="color:#c7d2fe">Your FlexiNex setup</span><h3>Recommended modules</h3><div class="rmods">{rmods}</div><p class="note" id="rNote"></p>{btn("Request a demo","~/contact.html","light").replace('<a ','<a id="rGo" ')}</div></div>
</div></section>'''

    cards = ''.join(proj_card(i,p) for i,p in enumerate(PROJECTS))
    hs = f'''<section class="hs dark" id="hs"><div class="hs-pin"><div class="pt-gl" data-particles data-size="3.2" aria-hidden="true"></div>
  <div class="wrap hs-head"><div><span class="eyebrow">Selected projects</span><h2 class="h2">Implementations across industries.</h2></div>
    <div class="hs-meta"><div class="hs-count"><b id="hsNow">01</b> / <span id="hsAll">{len(PROJECTS):02d}</span></div><div class="hs-bar" id="hsBar"><i></i></div>
    <div class="hs-nav"><button class="circ" id="hsPrev" aria-label="Previous project">{ic("left", sw="2")}</button><button class="circ" id="hsNext" aria-label="Next project">{ic("right", sw="2")}</button></div></div></div>
  <div class="hs-track" id="hsTrack">
    <div class="pc intro" style="background:#4f46e5 url('~/assets/img/art/intro.svg') center top/cover no-repeat"><h3>Every implementation is a custom fit.</h3><p style="color:rgba(255,255,255,.82);margin-top:.8rem">Scroll to see how FlexiNex connects ERP, HRMS, CRM and assets for different businesses. Click any project for details.</p></div>
    {cards}
    <div class="pc end"><h3>Your project could be next.</h3><p>See every project, filter by industry and module.</p>{btn("View all projects","~/projects.html","sm")}</div>
  </div></div></section>'''

    inds = ''.join(f'<a href="{ind_href(i)}" class="ind"><span class="ar">{ic("arrow", sw="2")}</span><span class="ic">{ic(i["icon"])}</span><h3>{i["name"]}</h3><p>{i["short"]}</p></a>' for i in INDUSTRIES if not i.get('svc'))
    industries = f'''<section class="sec paper"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Industries</span><h2 class="h2 r">Configured for the way your industry runs.</h2></div><div class="r">{tlink("See all industries","~/industries.html")}</div></div>
  <div class="ind-grid r">{inds}</div></div></section>'''

    body = f'''<section class="hero-wrap" id="heroWrap"><div class="hero-card on-dark" data-enter>
  <canvas class="gl" data-silk="violet"></canvas>
  <div class="hero-copy" id="heroCopy">
    <div class="mk lift"><img src="~/assets/img/brand/flexinex-logo-white.png" alt="" width="140" height="45"></div>
    <div class="eb lift">Connected ERP for growing businesses</div>
    <h1 class="split" data-accent-from="2">Flexible Solutions. Smarter Technology.</h1>
    <p class="lift">ERP, HRMS, CRM and asset management — one connected platform, shaped around how your team works.</p>
    <div class="btns lift" style="justify-content:center">{btn("Book a demo","~/contact.html")}<a href="#products" class="btn-o">Explore products</a></div>
  </div>
  {dash}
</div></section>
{clients_strip()}{facts}{products}{builder}{hs}{why_block()}{steps_block()}{industries}{faq_block(FAQ_HOME)}{cta_band()}{MODAL}
<p class="wrap sample" style="margin-top:-30px;padding-bottom:20px">Dashboard figures, project cards and names shown on this page are illustrative samples.</p>'''
    page('index.html','FlexiNex Technologies — ERP, HRMS, CRM & Asset Management','FlexiNex Technologies builds connected ERP, HRMS, CRM and Asset Management software for growing businesses. Based in Chennai, India.', body)

# ------------------------------------------------------------------ PRODUCTS overview
def products_page():
    rows = ''.join(f'''<article class="prow r"><div><span class="num">{i+1:02d} / {len(PRODUCTS):02d}</span><h2>{p["name"]}</h2><p class="lead">{p["intro"]}</p>
      <ul class="flist">{''.join(f"<li>{ic('check', sw='2.4')}{E(f[0])}</li>" for f in p["features"][:6])}</ul>
      <div class="btns">{btn("Explore " + p["short"], "~/" + p["url"], "sm ink")}{tlink("Book a demo", "~/contact.html?modules=" + p["slug"])}</div></div>
      <div class="pr-vis"><div class="mini" data-mini="{p["slug"]}"></div></div></article>''' for i,p in enumerate(PRODUCTS))
    caps = [('Accounts & GST','erp'),('Inventory & warehouses','erp'),('Purchase & approvals','erp'),('Sales orders & invoicing','erp'),('Production planning & costing','erp'),('Subcontracting & job work','erp'),('Quality control','erp'),
            ('Attendance & leave','hrms'),('Payroll','hrms'),('Employee self-service','hrms'),('Leads & follow-ups','crm'),('Quotations & pipeline','crm'),
            ('Asset register & tagging','asset-management'),('Preventive & breakdown maintenance','asset-management'),('Spare parts & maintenance schedules','asset-management'),('Depreciation','asset-management'),('Custom workflows & integrations','enterprise-extensions')]
    head = ''.join(f'<th>{p["short"]}</th>' for p in PRODUCTS)
    trs = ''.join(f'<tr><td>{c}</td>' + ''.join(f'<td>{"<span class=yes>"+ic("check", sw="3")+"</span>" if m==p["slug"] else "<span class=no-dot></span>"}</td>' for p in PRODUCTS) + '</tr>' for c,m in caps)
    body = page_hero([('Home','~/index.html'),('Products','')],'Products','One platform. Five connected modules.','Each module works on its own — and every module shares the same data. Start with what you need and switch on the rest when you are ready.',
        btn('Book a demo','~/contact.html','light') + '<a href="#compare" class="btn-o">Compare modules</a>', side='<div class="glass-hero" data-glass="platform" aria-hidden="true"></div><div class="mini" data-mini="erp"></div>') + f'''
<section class="sec"><div class="wrap">{rows}</div></section>
<section class="sec paper" id="compare"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Compare</span><h2 class="h2 r">Which module handles what.</h2></div><p class="lead r">Every capability below lives on the same shared database, so data entered once is available everywhere.</p></div>
  <div class="tbl-wrap r"><table class="ctbl"><thead><tr><th>Capability</th>{head}</tr></thead><tbody>{trs}</tbody></table></div>
</div></section>
{steps_block()}{cta_band()}'''
    page('products.html','Products — FlexiNex ERP, HRMS, CRM & Asset Management','Explore FlexiNex products: ERP, HRMS, CRM, Asset Management and Enterprise Extensions — one connected platform.', body, current='products.html')

# ------------------------------------------------------------------ PRODUCT detail
def product_page(p):
    i = PRODUCTS.index(p)
    feats = ''.join(f'<div class="card spot r"><span class="ic">{ic(k)}</span><h3>{t}</h3><p>{d}</p></div>' for t,d,k in p['features'])
    flow = ''.join(f'<li style="--i:{n}"><span class="fv-ic">{ic(k)}</span><b>{t}</b><small>{d}</small></li>' for n,(t,d,k) in enumerate(p['flow']))
    bens = ''.join(f'<div class="r"><span class="eyebrow">{j+1:02d}</span><h3 class="h3" style="margin:.9rem 0 .6rem">{t}</h3><p class="muted">{d}</p></div>' for j,(t,d) in enumerate(p['benefits']))
    others = [q for q in PRODUCTS if q is not p]
    rel = ''.join(f'<a href="~/{q["url"]}" class="card spot r"><span class="ic">{ic(q["icon"])}</span><h3>{q["name"] if q["slug"]!="erp" else "ERP"}</h3><p>{E(q["tag"])}</p><span class="tlink">Explore {ic("right", sw="2")}</span></a>' for q in others)
    nxt = PRODUCTS[(i+1) % len(PRODUCTS)]
    body = page_hero([('Home','~/index.html'),('Products','~/products.html'),(p['label'],'')],
        f'{i+1:02d} — {p["label"]}', p['tag'], p['intro'],
        btn(f'Book {"a" if p["short"]=="CRM" else "an"} {p["label"]} demo', f'~/contact.html?modules={p["slug"]}', 'light') + '<a href="#features" class="btn-o">See features</a>',
        side=f'<div class="glass-hero" data-glass="{p["slug"]}" aria-hidden="true"></div><div class="mini" data-mini="{p["slug"]}"></div>', silk=p['silk'], shift=p.get('shift','0')) + f'''
<section class="sec"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Why {p["short"]}</span><h2 class="h2 r">{p["name"]}, connected to everything else.</h2></div></div>
  <div class="grid g3">{bens}</div></div></section>
<section class="sec paper" id="features"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Features</span><h2 class="h2 r">Everything your team needs, in one module.</h2></div><p class="lead r">Configured during implementation to match your documents, approvals and reports.</p></div>
  <div class="grid g4">{feats}</div></div></section>
<section class="sec flow-sec"><div class="wrap">
  <div class="flowv r" style="--n:{len(p["flow"])}"><canvas class="gl" data-silk="indigo" data-shift=".25"></canvas>
    <div class="fv-h"><span class="eyebrow" style="color:#c7d2fe">How it flows</span><h3>One process, start to finish.</h3><p class="fv-sub">Each step updates the next automatically — no re-typing between departments.</p></div>
    <ol class="fv-track">{flow}</ol></div></div></section>
{faq_block(p["faqs"], title=f'{p["label"]} questions.')}
<section class="sec paper"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Works with</span><h2 class="h2 r">Better together.</h2></div><div class="r">{tlink("Next: " + nxt["name"], "~/" + nxt["url"])}</div></div>
  <div class="grid g4">{rel}</div></div></section>
{cta_band(title=f'See {p["label"]} working on your data.', mods=p["slug"])}
<p class="wrap sample" style="margin-top:-30px;padding-bottom:20px">Figures shown in the preview are illustrative. Feature list to be confirmed against the current FlexiNex release.</p>'''
    page(p['url'], f'{p["name"]} — FlexiNex Technologies', p['intro'], body, current='products.html')

# ------------------------------------------------------------------ INDUSTRIES
def svc_block(i):
    items = ''.join(f"<li>{ic('check', sw='2.4')}{c}</li>" for c in i["chal"])
    why = ''.join(f"<li>{ic('check', sw='2.4')}{c}</li>" for c in i["solv"])
    return (f'<article class="ind-block r" id="{i["id"]}"><div class="hd"><span class="ic">{ic(i["icon"])}</span><div><h2>{i["name"]}</h2><p class="muted">{i["short"]}</p></div></div>'
            f'<div class="solv"><h4>What we build</h4><ul>{items}</ul></div><div class="solv"><h4>Why FlexiNex Technologies</h4><ul>{why}</ul></div>'
            f'<div class="foot"><div></div><div class="btns">{tlink("View full page", ind_href(i))}{btn("Discuss your project", "~/contact.html?industry=" + i["id"], "sm")}</div></div></article>')

def industries_page():
    nav = ''.join(f'<a href="#{i["id"]}"><i></i>{i["name"]}</a>' for i in INDUSTRIES)
    names = {p['slug']:(p['name'] if p['slug']!='erp' else 'ERP') for p in PRODUCTS}
    blocks = ''.join(svc_block(i) if i.get('svc') else f'''<article class="ind-block r" id="{i["id"]}">
  <div class="hd"><span class="ic">{ic(i["icon"])}</span><div><h2>{i["name"]}</h2><p class="muted">{i["short"]}</p></div></div>
  {f'<p class="ind-intro">{i["intro"]}</p>' if i.get("intro") else ''}
  {('<div class="ind-caps">' + ''.join(f'<div class="cap"><span class="ic">{ic(k)}</span><div><b>{t}</b><span>{d}</span></div></div>' for t,d,k in i["caps"]) + '</div>') if i.get("caps") else ''}
  <div class="chal"><h4>Common challenges</h4><ul>{''.join(f"<li>{ic('x', sw='2.2')}{c}</li>" for c in i["chal"])}</ul></div>
  <div class="solv"><h4>How FlexiNex helps</h4><ul>{''.join(f"<li>{ic('check', sw='2.4')}{s}</li>" for s in i["solv"])}</ul></div>
  <div class="foot"><div><h4 style="margin-bottom:.6rem">Recommended modules</h4><div class="mchips">{''.join(f'<a href="~/products/{m}.html">{names[m]}</a>' for m in i["mods"])}</div></div>
  <div class="btns">{tlink("View full page", ind_href(i))}{btn("Discuss your " + i["name"].split(" ")[0].lower() + " setup", "~/contact.html?industry=" + i["id"] + "&modules=" + ",".join(i["mods"]), "sm")}</div></div>
</article>''' for i in INDUSTRIES)
    body = page_hero([('Home','~/index.html'),('Industries','')],'Industries','Configured for the way your trade works.','Every implementation starts from your workflows, not a template. Here is how FlexiNex fits the industries we serve.',
        btn('Book a demo','~/contact.html','light') + '<a href="#manufacturing" class="btn-o">Browse industries</a>', silk='indigo', short=True, art='asset-management') + f'''
<section class="sec"><div class="wrap ind-detail"><nav class="ind-nav" aria-label="Industries">{nav}</nav><div>{blocks}
<p class="sample">Industry list and examples to be confirmed by FlexiNex.</p></div></div></section>
{cta_band(title="Don't see your industry?", lead='FlexiNex is configured per trade. Tell us how your business runs and we will show you how it fits.')}'''
    page('industries.html','Industries — FlexiNex Technologies','How FlexiNex ERP, HRMS, CRM and Asset Management fit manufacturing, retail and e-commerce, trading and distribution, project management, automotive and auto components, and logistics and supply chain.', body, current='industries.html')

# ------------------------------------------------------------------ PROJECTS
def projects_page():
    inds = [('all','All industries')] + [(i['id'], i['name']) for i in INDUSTRIES if any(p['ind']==i['id'] for p in PROJECTS)]
    mods = [('all','All modules'),('erp','ERP'),('hrms','HRMS'),('crm','CRM'),('assets','Assets'),('extensions','Extensions')]
    fb = ''.join(f'<button class="fchip" data-g="ind" data-v="{v}" aria-pressed="{"true" if v=="all" else "false"}">{l}</button>' for v,l in inds)
    fm = ''.join(f'<button class="fchip" data-g="mod" data-v="{v}" aria-pressed="{"true" if v=="all" else "false"}">{l}</button>' for v,l in mods)
    cards = ''.join(proj_card(i,p,True) for i,p in enumerate(PROJECTS))
    body = page_hero([('Home','~/index.html'),('Projects','')],'Projects','Implementations across industries.','A selection of the ways FlexiNex connects ERP, HRMS, CRM and assets for growing businesses. Filter by industry or module, and open any project for details.',
        btn('Discuss your project','~/contact.html','light'), silk='plum', shift='.3', short=True, art='crm') + f'''
<section class="sec"><div class="wrap">
  <div id="filters" class="r"><div class="filters" role="group" aria-label="Filter by industry">{fb}</div>
  <div class="filters" role="group" aria-label="Filter by module" style="margin-top:-20px">{fm}<span class="fcount" id="fcount" aria-live="polite"></span></div></div>
  <div class="pgrid">{cards}</div>
</div></section>
{cta_band(title='Your project could be next.')}{MODAL}'''
    page('projects.html','Projects — FlexiNex Technologies','Selected FlexiNex implementations across manufacturing, distribution, construction, services and institutions.', body, current='projects.html')

# ------------------------------------------------------------------ ABOUT
def about_page():
    pr = ''.join(f'<div class="card spot r"><span class="ic">{ic(k)}</span><h3>{t}</h3><p>{d}</p></div>' for t,d,k in PRINCIPLES)
    body = page_hero([('Home','~/index.html'),('About us','')],'About FlexiNex','Flexible solutions. Smarter technology.','We build connected business solutions that bring ERP, HRMS, CRM and Asset Management together to help growing businesses operate smarter, work more efficiently and stay in control.',
        btn('Work with us','~/contact.html','light') + '<a href="#principles" class="btn-o">Our principles</a>', silk='aurora', shift='.6', short=True, art='platform', accent=2) + f'''
<section class="sec"><div class="wrap"><span class="eyebrow r">Our story</span>
  <p class="statement" data-words style="margin-top:1.6rem">Our commitment goes beyond implementation. We work alongside our clients with the technology, expertise and continued support they need to adapt, grow and succeed.</p></div></section>
<section class="sec dark pt-host"><div class="pt-gl" data-particles data-size="2" aria-hidden="true"></div><div class="wrap">
  <span class="eyebrow r">What drives us</span>
  <p class="quote r" style="margin-top:1.4rem">Software should <em>fit</em> the business — not force the business to fit the software.</p>
  <div class="vmv">
    <div class="r"><small>Vision</small><p>Connected software that fits how growing businesses work.</p></div>
    <div class="r"><small>Mission</small><p>To customise, implement and support ERP, HRMS, CRM and asset systems that help teams run better every day.</p></div>
    <div class="r"><small>Values</small><p>Clarity, focus and flexibility — and a commitment to improving alongside our clients, cycle after cycle.</p></div>
  </div></div></section>
<section class="sec" id="principles"><div class="wrap">
  <div class="head-row"><div><span class="eyebrow r">Principles</span><h2 class="h2 r">Four principles behind every project.</h2></div></div>
  <div class="grid g4">{pr}</div></div></section>
{why_block()}{steps_block()}
<section class="sec-sm" id="visit"><div class="wrap"><div class="office r">
  <div class="oi"><span class="eyebrow">Visit us</span><h2 class="h3">Our Chennai office</h2>
    <p class="muted">{CONTACT["address"]}</p>
    <p><a href="mailto:{CONTACT["email"]}" class="tlink">{EMAIL_HTML}</a></p>
    <p class="muted">{CONTACT["phone1"]} · {CONTACT["phone2"]}</p>
    <div class="btns">{btn("Get directions","https://www.google.com/maps/search/?api=1&query=" + quote_plus(CONTACT["address"]),"sm ink").replace('<a ','<a target="_blank" rel="noopener" ')}</div></div>
  <iframe title="FlexiNex office map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={quote_plus(CONTACT['address'])}&z=15&output=embed"></iframe>
</div></div></section>
{cta_band()}'''
    page('about.html','About us — FlexiNex Technologies','FlexiNex Technologies is a Chennai company building connected ERP, HRMS, CRM and asset management software for growing businesses.', body, current='about.html')

# ------------------------------------------------------------------ CONTACT
def contact_page():
    mods = ''.join(f'<input type="checkbox" name="modules" id="m-{p["slug"]}" value="{p["slug"]}"><label for="m-{p["slug"]}">{p["name"] if p["slug"]!="erp" else "ERP"}</label>' for p in PRODUCTS)
    inds = ''.join(f'<option value="{i["id"]}">{i["name"]}</option>' for i in INDUSTRIES)
    body = page_hero([('Home','~/index.html'),('Contact','')],'Book a demo','Let’s see how FlexiNex fits your business.','Tell us a little about your team. We’ll get back to you shortly to schedule a walkthrough with the people who build the system.',
        f'<a href="#form" class="btn-o">Fill the form</a><a href="tel:{CONTACT["tel1"]}" class="btn-o">{ic("phone")} {CONTACT["phone1"]}</a>', silk='violet', shift='.2', short=True, art='hrms') + f'''
<section class="sec" id="form"><div class="wrap contact-grid">
  <form class="form r" id="contactForm" novalidate>
    <h2>Request your demo</h2>
    <div class="fld"><input id="name" name="name" placeholder=" " autocomplete="name" required><label for="name">Full name *</label><div class="err"></div></div>
    <div class="fld"><input id="company" name="company" placeholder=" " autocomplete="organization" required><label for="company">Company *</label><div class="err"></div></div>
    <div class="fld"><input id="email" name="email" type="email" placeholder=" " autocomplete="email" required><label for="email">Work email *</label><div class="err"></div></div>
    <div class="fld"><input id="phone" name="phone" type="tel" placeholder=" " autocomplete="tel"><label for="phone">Phone</label><div class="err"></div></div>
    <div class="fld"><select id="size" name="size"><option value="">Select</option><option>1–25</option><option>26–100</option><option>101–500</option><option>500+</option></select><label for="size">Team size</label></div>
    <div class="fld"><select id="industry" name="industry"><option value="">Select</option>{inds}<option value="other">Other</option></select><label for="industry">Industry</label></div>
    <div class="full"><div class="grp-t">Modules you're interested in</div><div class="chips">{mods}</div></div>
    <div class="full"><div class="grp-t">Preferred way to reach you</div><div class="chips">
      <input type="radio" name="pref" id="p-email" value="Email" checked><label for="p-email">Email</label>
      <input type="radio" name="pref" id="p-phone" value="Phone call"><label for="p-phone">Phone call</label>
      <input type="radio" name="pref" id="p-wa" value="WhatsApp"><label for="p-wa">WhatsApp</label></div></div>
    <div class="fld full"><textarea id="message" name="message" placeholder=" "></textarea><label for="message">Tell us about your business and what you'd like to improve</label></div>
    <div class="hp" aria-hidden="true"><label for="website">Website</label><input id="website" name="website" tabindex="-1" autocomplete="off"></div>
    <label class="full consent"><input type="checkbox" name="consent" checked> I agree to be contacted by FlexiNex about my enquiry.</label>
    <div class="form-msg" id="formMsg" role="alert"></div>
    <div class="full"><button class="submit" type="submit"><span class="spin"></span><span class="t">Send request</span></button></div>
    <div class="done"><div class="tick"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h3>Thank you, <span id="doneName"></span>.</h3><p class="muted">Your request has reached the FlexiNex team. We'll be in touch shortly.</p>
      <div class="btns" style="justify-content:center;margin-top:1.6rem">{btn("Back to home","~/index.html","sm ink")}{tlink("Explore products","~/products.html")}</div></div>
  </form>
  <aside class="side-cards">
    <a class="scard r" href="mailto:{CONTACT["email"]}"><span class="ic">{ic("mail")}</span><span><small>Email</small><b>{EMAIL_HTML}</b></span></a>
    <a class="scard r" href="tel:{CONTACT["tel1"]}"><span class="ic">{ic("phone")}</span><span><small>Sales enquiries</small><b>{CONTACT["phone1"]} · {CONTACT["phone2"]}</b></span></a>
    <a class="scard r" href="#visit"><span class="ic">{ic("pin")}</span><span><small>Office</small><b>{CONTACT["address"]}</b></span></a>
    <div class="scard dk r"><span class="eyebrow" style="color:#c7d2fe">What happens next</span>
      <ol><li>We review your request and get back to you.</li><li>A short call to understand your process.</li><li>A tailored demo with the team that builds FlexiNex.</li><li>A written scope before any work begins.</li></ol></div>
  </aside>
</div></section>
<section class="sec-sm" id="visit"><div class="wrap"><div class="office r">
  <div class="oi"><span class="eyebrow">Visit us</span><h2 class="h3">FlexiNex Technologies, Chennai</h2><p class="muted">{CONTACT["address"]}</p>
    <div class="btns">{btn("Get directions","https://www.google.com/maps/search/?api=1&query=" + quote_plus(CONTACT["address"]),"sm ink").replace('<a ','<a target="_blank" rel="noopener" ')}<button class="btn-o" data-copy="{CONTACT["address"]}" type="button">Copy address</button></div></div>
  <iframe title="FlexiNex office map" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q={quote_plus(CONTACT['address'])}&z=15&output=embed"></iframe>
</div></div></section>
{faq_block(FAQ_HOME[:3]+[FAQ_HOME[4]], title='Before you book.')}'''
    page('contact.html','Contact & book a demo — FlexiNex Technologies','Book a demo of FlexiNex ERP, HRMS, CRM or Asset Management. Call +91 70922 03304 or email sales@flexinextechnologies.com.', body, current='contact.html')

# ------------------------------------------------------------------ MANUFACTURING library
# Brochure library cards. When brochures are ready, point each card at its PDF;
# until then each card opens the contact form asking for that brochure.
LIB_PRODUCTS = ['ERP', 'HRMS', 'CRM', 'Asset Management', 'Enterprise Extensions']
LIB_INDUSTRIES = ['Sheet-metal fabrication', 'Auto components', 'Industrial engineering equipment', 'Pump & valve manufacturing', 'CNC job shops', 'Plastics & moulding']
LIB_ROLES = ['Managing Director', 'Production Manager', 'Planning Manager', 'Quality Manager', 'Store Manager', 'Purchase Manager', 'Maintenance Manager', 'HR Manager', 'Finance Head', 'Sales Manager']
LIB = [
 ('Sheet-metal fabrication','Production','ERP','Production Manager','Keep every job on the shop floor moving on schedule','See work orders, machine loads and material status in one place, so delays show up before they cost you a delivery.'),
 ('Auto components','Quality','ERP','Quality Manager','Full batch and lot traceability for every part you ship','Trace any component back to its raw-material batch and forward to the customer — ready for audits and recalls.'),
 ('Industrial engineering equipment','Planning','ERP','Planning Manager','Plan material requirements from real demand','Turn orders and BOMs into purchase and production plans, with shortages flagged well in advance.'),
 ('Pump & valve manufacturing','Stores','ERP','Store Manager','Stores that always know what is on the shelf','Bin-wise stock, issues against job cards and returns, with every movement recorded as it happens.'),
 ('CNC job shops','Job work','ERP','Production Manager','Handle customer material on job work, cleanly','Track material in and out, processing stages and job-work billing without separate registers.'),
 ('Sheet-metal fabrication','Costing','ERP','Managing Director','Know the true cost of every job','Material, machine time, labour and overheads rolled up per job, so quotes and margins are based on facts.'),
 ('Auto components','Subcontracting','ERP','Purchase Manager','Stay in control of material sent to subcontractors','See what went out, what came back and what is pending, with charges matched to each challan.'),
 ('CNC job shops','Purchase','ERP','Purchase Manager','Buy on time, without over-stocking','Reorder levels, approved vendors and lead times drive purchase suggestions your team can act on.'),
 ('Industrial engineering equipment','Maintenance','Asset Management','Maintenance Manager','Fewer breakdowns with planned maintenance','Preventive schedules by calendar or machine hours, with full history and spares for every machine.'),
 ('Pump & valve manufacturing','Spare parts','Asset Management','Maintenance Manager','Spares ready before the machine stops','Link spare parts to machines, track consumption and get reorder alerts for critical spares.'),
 ('Plastics & moulding','Attendance & payroll','HRMS','HR Manager','Shift-wise attendance that flows straight into payroll','Biometric attendance, overtime and shift allowances calculated automatically every month.'),
 ('Sheet-metal fabrication','Workforce','HRMS','Production Manager','Know who is on the floor, shift by shift','Live attendance by line and shift helps supervisors plan manpower before the shift starts.'),
 ('Auto components','Sales','CRM','Sales Manager','Turn RFQs into orders faster','Track every enquiry and quotation, with costing from ERP and follow-ups that never slip.'),
 ('Industrial engineering equipment','Insights','ERP','Managing Director','One dashboard for the whole plant','Orders, production, stock and collections on one screen, updated as work happens.'),
 ('Pump & valve manufacturing','Quality','ERP','Quality Manager','Inspection at every stage, recorded once','Incoming, in-process and final inspection, with rejections and rework tracked against each order.'),
 ('Plastics & moulding','Finance','ERP','Finance Head','Close the month without chasing spreadsheets','Production, stores and payroll post to accounts automatically, so the books stay current.'),
 ('CNC job shops','Workflows','Enterprise Extensions','Managing Director','Approvals and reports built your way','Approval chains, print formats and reports configured to how your plant already works.'),
 ('Plastics & moulding','Asset register','Asset Management','Finance Head','Every mould and machine accounted for','An asset register with location, custodian and depreciation, posted directly to the books.'),
]

MFG_FAQ = [
 ('Can FlexiNex handle job work and subcontracting together?','Yes. Material sent out for subcontracting and customer material received on job work are tracked separately, each with its own challans, stages and billing.'),
 ('Does it support batch and lot traceability?','Yes. Lots and batches are recorded from receipt through production to dispatch, so any finished item can be traced back to its raw material.'),
 ('Can we start with production and add maintenance later?','Yes. Every module shares the same database, so you can switch on Asset Management, HRMS or CRM whenever you are ready.'),
 ('How do I get a brochure?','Open any card in the library and send the request. Our team will email the brochure and can walk you through it in a demo.')]

def lib_dd(key, label, icon, opts):
    items = f'<button type="button" role="option" data-v="" aria-selected="true">All</button>' + ''.join(f'<button type="button" role="option" data-v="{E(o)}" aria-selected="false">{E(o)}</button>' for o in opts)
    return (f'<div class="dd" data-key="{key}"><button type="button" class="dd-btn" aria-haspopup="listbox" aria-expanded="false">{ic(icon)}'
            f'<span class="dd-l" data-label="{label}">{label}</span>{ic("chev", sw="2")}</button><div class="dd-menu" role="listbox" aria-label="{label}">{items}</div></div>')

def lib_card(c):
    ind, topic, pr, role, t, d = c
    text = E((ind + ' ' + topic + ' ' + pr + ' ' + role + ' ' + t + ' ' + d).lower())
    return (f'<a class="lib-card r" href="~/contact.html?brochure={quote_plus(t)}&amp;industry=manufacturing" data-cursor="Request" '
            f'data-product="{E(pr)}" data-industry="{E(ind)}" data-role="{E(role)}" data-text="{text}">'
            f'<div class="lc-top"><span class="lc-tag">{E(ind)}</span><span class="lc-topic">{ic("target", sw="2")}{E(topic)}</span></div>'
            f'<div class="lc-title"><h3>{E(t)}</h3><span class="lc-go">{ic("arrow", sw="2")}</span></div>'
            f'<p>{E(d)}</p>'
            f'<div class="lc-foot"><span class="lc-role">{ic("user", sw="2")}{E(role)}</span><span class="lc-prod">{E(pr)}</span></div></a>')

def manufacturing_page():
    m = INDUSTRIES[0]
    caps = ''.join(f'<div class="card spot r"><span class="ic">{ic(k)}</span><h3>{t}</h3><p>{d}</p></div>' for t, d, k in m['caps'])
    cards = ''.join(lib_card(c) for c in LIB)
    hero = page_hero([('Home', '~/index.html'), ('Industries', '~/industries.html'), ('Manufacturing', '')], 'Industries · Manufacturing',
        'Run your plant on one connected system.', m['intro'],
        btn('Book a manufacturing demo', '~/contact.html?industry=manufacturing&modules=erp,hrms,asset-management', 'light') + '<a href="#library" class="btn-o">Browse the library</a>',
        silk='indigo', shift='.4', short=True, art='erp')
    capsec = ('<section class="sec"><div class="wrap">'
        '<div class="head-row"><div><span class="eyebrow r">Capabilities</span><h2 class="h2 r">Built for the way manufacturers work.</h2></div>'
        '<p class="lead r">From planning to dispatch: production, quality, stores, maintenance and people on one platform.</p></div>'
        f'<div class="grid g3">{caps}</div></div></section>')
    libsec = ('<section class="sec paper" id="library"><div class="wrap">'
        '<div class="head-row"><div><span class="eyebrow r">Resource library</span><h2 class="h2 r">Manufacturing brochures by product, industry and role.</h2></div>'
        '<p class="lead r">Find the brochure that fits your plant and your role. Request any of them and our team will send it over.</p></div>'
        '<div class="lib-bar r" id="libBar">'
        f'<label class="lib-search">{ic("search", sw="2")}<input type="search" id="libQ" placeholder="Search brochures by keyword, product, or industry…" aria-label="Search brochures"></label>'
        + lib_dd('product', 'Product', 'erp', LIB_PRODUCTS) + lib_dd('industry', 'Industry', 'factory', LIB_INDUSTRIES) + lib_dd('role', 'Role', 'user', LIB_ROLES) +
        '</div><div class="lib-meta"><span id="libCount" aria-live="polite"></span><div class="lib-chips" id="libChips"></div></div>'
        f'<div class="lib-grid" id="libGrid">{cards}</div>'
        '<div class="lib-empty" id="libEmpty" hidden><h3>No brochures match those filters.</h3><p class="muted">Try a different keyword or clear the filters.</p>'
        '<button type="button" class="btn-o" id="libClear">Clear filters</button></div></div></section>')
    flow = [('Planning', 'cal'), ('Purchase', 'cart'), ('Stores', 'box'), ('Production', 'factory'), ('Quality', 'shield'), ('Dispatch', 'truck')]
    prom = [('Live shop-floor visibility', 'Every work order, operation and machine, as it happens.'),
            ('Full traceability', 'Each finished lot traced back to its raw-material batches and forward to the customer.'),
            ('True costing', 'Material, labour and overhead costs per order, product and plant.')]
    nodes = ''.join(f'<li style="--i:{k}"><span class="fv-ic">{ic(k2)}</span><b>{E(t)}</b></li>' for k, (t, k2) in enumerate(flow))
    ps = ''.join(f'<div class="fv-p"><span>0{k+1}</span><h4>{E(t)}</h4><p>{E(x)}</p></div>' for k, (t, x) in enumerate(prom))
    flowsec = ('<section class="sec flow-sec"><div class="wrap">'
        f'<div class="flowv r" style="--n:{len(flow)}"><canvas class="gl" data-silk="indigo" data-shift=".25"></canvas>'
        '<div class="fv-h"><span class="eyebrow" style="color:#c7d2fe">How it connects</span><h3>From raw material to finished goods, on one platform</h3></div>'
        f'<ol class="fv-track">{nodes}</ol><div class="fv-ps">{ps}</div></div></div></section>')
    body = hero + flowsec + capsec + libsec + faq_block(MFG_FAQ, title='Manufacturing questions.') + cta_band(title='See FlexiNex running on your shop floor.', mods='erp,hrms,asset-management')
    page('industries/manufacturing/index.html', 'Manufacturing ERP — FlexiNex Technologies',
         'FlexiNex for manufacturers: production planning, costing, job work, subcontracting, quality, maintenance and payroll, plus a brochure library by product, industry and role.',
         body, current='industries.html')

# ------------------------------------------------------------------ RICH INDUSTRY PAGES (Retail & e-Commerce, Logistics & Supply Chain)
# Content from "FlexiNex Company Profile Discussion 2" (client-supplied).
RICH = {
 'retail': dict(
  art='crm', eyebrow='Industries · Retail & e-Commerce',
  headline='One platform to manage every retail transaction.',
  lead='Inventory, purchasing, sales, customers and accounts on one integrated platform, whether you run a single outlet, a chain of stores, a wholesale network or an online business.',
  tagline='Simplify retail operations. Accelerate sales. Deliver better customer experiences.',
  intro=['In today\u2019s competitive retail and e-commerce landscape, businesses must manage multiple sales channels, constantly changing inventory, customer expectations and complex operational processes. Managed separately, these lead to stock discrepancies, delayed order fulfilment, operational inefficiencies and reduced profitability.',
         'FlexiNex ERP brings your retail and e-commerce operations together on one platform, with greater visibility and control over inventory, purchasing, sales, customer management, financial transactions and business performance.'],
  flow=[('Purchase','cart'),('Inventory','box'),('Stores & online','store'),('Billing','invoice'),('Customers','people'),('Accounts','ledger')],
  flow_t='Every transaction, connected end to end',
  promises=[('Complete operational control','Know what is happening across your stores, warehouses and sales channels.'),
            ('Inventory & financial accuracy','Reduce operational gaps and improve business control.'),
            ('Growth & scalability','Build a stronger operational foundation as your business expands.')],
  chal_t='Understanding your business challenges.', chal_l='The issues retail and e-commerce businesses face as they expand.',
  chal=[('Inventory inaccuracy','Difficulty keeping stock levels accurate across outlets, warehouses and sales channels.','box'),
        ('Disconnected sales channels','Physical stores, online orders and wholesale managed in separate systems.','plug'),
        ('Stock availability','Frequent stock-outs, excess inventory and slow-moving products that go unnoticed.','chart'),
        ('Complex order management','Delays in processing, tracking, packing and fulfilling customer orders.','clock'),
        ('Purchasing inefficiencies','Hard to see replenishment needs, manage suppliers and control procurement costs.','cart'),
        ('Limited business visibility','No consolidated view of sales, inventory, profitability and outstanding payments.','search'),
        ('Customer management','Customer records, purchase history and credit transactions are hard to keep track of.','people'),
        ('Financial reconciliation','Time-consuming reconciliation of sales, collections, expenses and stock valuation.','ledger')],
  caps_t='How FlexiNex ERP transforms your retail business.',
  caps=[('Centralised inventory management','Complete control over inventory across stores, warehouses and business locations.','box',
         ['Real-time stock visibility across multiple locations','Product-, category- and brand-wise tracking','Barcode-based product identification and stock transactions','Batch, serial number and expiry tracking, where applicable','Stock transfers between branches and warehouses','Minimum and maximum stock level monitoring','Fast- and slow-moving product identification','Accurate stock valuation and inventory reporting']),
        ('Integrated sales management','Manage every sales transaction efficiently with complete visibility.','invoice',
         ['Faster, streamlined sales order processing','Retail and wholesale sales management','Customer-specific pricing and discounts','Multiple invoice and transaction types','Credit limits and outstanding monitoring','Sales returns and credit notes','Salesperson- and outlet-wise performance','Consolidated sales reports across locations']),
        ('E-commerce order management','Greater control and visibility over your online business.','cart',
         ['Centralised visibility of customer orders','Structured order processing and fulfilment workflows','Order status monitoring','Inventory visibility to support order commitments','Cancellations and returns','Coordination between warehouse, sales and dispatch','Integration with e-commerce platforms and external applications, subject to integration scope']),
        ('Smart procurement management','The right products, at the right time and the right cost.','tag',
         ['Supplier and vendor management','Purchase requisitions and purchase orders','Purchase price and supplier comparison','Goods receipts and purchase invoices','Purchase returns and supplier outstanding','Stock replenishment planning','Purchase analysis and supplier performance reports']),
        ('Customer relationship & credit','Stronger customer relationships with financial discipline.','people',
         ['Centralised customer database','Purchase history and transaction visibility','Customer-specific pricing and credit limits','Receivables and overdue payment tracking','Customer-wise sales analysis','Visibility of repeat purchases and customer contribution']),
        ('Financial & accounting management','Operational transactions connected straight to accounting.','ledger',
         ['Integrated sales and purchase accounting','General ledger and financial accounting','Accounts receivable and payable','Cash and bank transactions','Tax and statutory accounting configuration','Profit and loss reporting','Outstanding and cash-flow visibility','Consolidated financial reporting']),
        ('Business intelligence & MIS','Meaningful operational and financial information for better decisions.','chart',
         ['Daily and monthly sales analysis','Product- and category-wise performance','Outlet- and branch-wise performance','Inventory ageing and stock movement','Purchase and supplier analysis','Gross margin and profitability analysis','Customer outstanding reports','Management dashboards and business MIS'])],
  cmp_t='In-store and online, each handled properly.', cmp_l='Retail and e-commerce are related, but they are not identical. FlexiNex ERP covers what each one needs.',
  cmp=[('Retail','store',['Store-wise sales','Store sales and billing','Store inventory','Barcode management','Customer credit','Branch management','Retail profitability']),
       ('E-commerce','cart',['Online order management','Order fulfilment','Multi-channel inventory','Online stock availability','Online customer transactions','Returns and cancellations','Channel-wise profitability'])],
  models_t='Designed for every retail business model.',
  models=[('Multi-outlet retailers','Central management of outlets, inventory and financial transactions.','store'),
          ('Supermarkets & department stores','Product-level inventory, barcode tracking, purchasing and sales control.','cart'),
          ('Electronics & appliance retailers','Serial number tracking, warranty-related product identification and inventory.','scan'),
          ('Fashion & lifestyle retailers','Inventory by attributes such as size, colour and category.','tag'),
          ('Wholesale & distribution','Bulk sales, customer-specific pricing, credit and warehouse operations.','bag'),
          ('E-commerce businesses','Central order and inventory management, ready to connect with online selling platforms.','globe'),
          ('Retail chains & franchises','Multi-location visibility and consolidated business reporting.','link')],
  why_t='One integrated platform. Greater control. Room to grow.',
  why=[('Centralised operations','Purchasing, inventory, sales and finance connected.'),('Multi-location management','Branches, stores and warehouses monitored from one place.'),
       ('Improved inventory accuracy','Fewer discrepancies and better stock visibility.'),('Operational efficiency','Less repetitive manual work and fewer disconnected processes.'),
       ('Better financial control','Revenue, expenses, receivables and profitability in view.'),('Scalable management','Ready as operations and transaction volumes grow.'),
       ('Flexible configuration','Adapted to your processes and business requirements.'),('Management visibility','The right information to make timely decisions.')],
  cta_t='Take control of your retail business.',
  cta_l='Your customers expect convenience, availability and faster service. Your business needs accuracy, efficiency and profitability. Let us understand your processes and show you how FlexiNex ERP fits.'),

 'logistics': dict(
  art='platform', eyebrow='Industries · Logistics & Supply Chain',
  headline='From procurement to delivery, in complete control.',
  lead='Procurement, inventory, warehouses, orders, dispatch and finance on one integrated platform, for logistics companies, distribution networks, warehouse operators and transport businesses.',
  tagline='Connect operations. Optimise movement. Deliver with confidence.',
  intro=['Efficient logistics and supply chain management is essential for timely deliveries, accurate inventory and controlled operating costs. Multiple warehouses, transport activities, shipment schedules, stock movements and customer commitments become harder to manage as operations grow.',
         'Disconnected systems and manual coordination often lead to delivery delays, inventory discrepancies, higher transport costs and unhappy customers. FlexiNex ERP brings procurement, inventory, warehouse management, order processing, dispatch and finance together on one platform.'],
  flow=[('Procurement','cart'),('Warehouse','box'),('Orders','doc'),('Dispatch','truck'),('Delivery','pin'),('Finance','ledger')],
  flow_t='One connected flow, from supplier to customer',
  promises=[('Visibility','Stock, orders, deliveries and costs in one place.'),('Coordination','Sales, warehouse and logistics teams working from the same data.'),('Control','Freight, transport and operating expenses tracked against revenue.')],
  chal_t='Addressing your business challenges.', chal_l='What logistics and supply chain businesses commonly face.',
  chal=[('Inventory visibility','Hard to track stock availability and movement across warehouses and locations.','box'),
        ('Warehouse inefficiencies','Inward receipts, storage, transfers, picking and dispatch are difficult to manage.','scan'),
        ('Delivery delays','Shipment schedules, dispatches and delivery commitments are hard to coordinate.','clock'),
        ('Transportation costs','Little visibility into vehicle expenses, freight charges and transport profitability.','wallet'),
        ('Order management','Customer orders and warehouse fulfilment are slow to process and coordinate.','doc'),
        ('Vendor & supplier coordination','Procurement, transporters, service providers and payments are hard to manage.','people'),
        ('Limited operational visibility','No consolidated view of inventory, deliveries, expenses and profitability.','search')],
  caps_t='How FlexiNex ERP helps your business.',
  caps=[('Inventory & warehouse management','Manage inventory across warehouses and storage locations with better accuracy.','box',
         ['Stock receipts and issues','Transfers between warehouses and locations','Stock adjustments','Inventory valuation','Complete visibility of stock movement']),
        ('Purchase & procurement','Streamlined buying so required materials and supplies arrive on time.','cart',
         ['Purchase requisitions','Supplier management','Purchase orders and goods receipts','Supplier payments','Better procurement planning']),
        ('Order & dispatch management','Timely processing of every customer commitment.','truck',
         ['Customer orders and order fulfilment','Delivery documentation','Dispatch activities','Coordination between sales, warehouse and logistics teams']),
        ('Transportation & freight costs','Better control over logistics expenditure.','wallet',
         ['Transportation expenses','Freight charges','Transporter payments','Delivery-related costs','Operational expense analysis']),
        ('Sales & distribution','Customer transactions and distribution channels in one view.','bag',
         ['Customer transactions and sales orders','Invoicing and returns','Collections','Customer-wise sales performance','Coordination across distribution channels']),
        ('Financial & accounting management','Logistics and supply chain transactions integrated with accounts.','ledger',
         ['Revenue and operating expenses','Supplier payments','Customer outstanding','Freight costs','Overall profitability']),
        ('Business intelligence & MIS','Meaningful information for informed management decisions.','chart',
         ['Warehouse inventory and stock movement','Purchase performance','Order fulfilment and dispatches','Transportation expenses','Financial performance'])],
  cmp_t='Two kinds of business. One platform.', cmp_l='Logistics & supply chain covers two different segments. FlexiNex ERP supports both.',
  cmp=[('Logistics service providers','truck',['Freight management','Transporter management','Shipment coordination','Delivery documentation','Freight cost accounting','Vehicle expense tracking']),
       ('Supply chain & distribution','box',['Procurement management','Inventory management','Warehouse management','Order fulfilment','Sales and distribution','Stock transfers'])],
  models_t='Designed for logistics & supply chain businesses.',
  models=[('Logistics & transportation companies','','truck'),('Freight forwarding businesses','','globe'),('Warehouse & storage operators','','box'),
          ('Distribution & supply chain companies','','link'),('Wholesale & trading businesses','','bag'),('Courier & cargo operations','','doc'),
          ('Third-party logistics (3PL) providers','','people'),('Import & export businesses','','pin')],
  why_t='Why choose FlexiNex ERP for your supply chain.',
  why=[('Integrated operations','Purchasing, inventory, sales, logistics and finance connected.'),('Warehouse visibility','Better control over inventory across locations.'),
       ('Improved coordination','Order processing, dispatch and delivery activities streamlined.'),('Cost control','Freight, transport and operating expenses monitored.'),
       ('Operational efficiency','Fewer manual processes, better information flow between departments.'),('Financial transparency','Clear view of revenue, expenses and profitability.'),
       ('Scalable operations','Expansion across warehouses, branches and distribution networks.')],
  cta_t='Build a smarter, more connected supply chain.',
  cta_l='From procurement and warehouse management to dispatch, distribution and financial control, FlexiNex ERP brings your critical operations together. Request a personalised demo.'),
}

RICH['distribution'] = dict(
  art='erp', eyebrow='Industries · Trading & Distribution',
  headline='Simplify trading operations. Strengthen distribution. Accelerate business growth.',
  lead='Purchasing, inventory, sales, orders, warehouses and accounts on one integrated platform, for wholesalers, distributors, dealers, importers and multi-location trading companies.',
  tagline='One integrated platform for trading and distribution.',
  intro=['Trading and distribution businesses operate in a highly competitive environment where efficient procurement, accurate inventory, competitive pricing and timely order fulfilment are critical. Multiple suppliers, product categories, warehouses, customer accounts and distribution channels become harder to manage as volumes grow.',
         'Disconnected systems and manual processes lead to inventory discrepancies, procurement inefficiencies, delayed orders, pricing inconsistencies and limited visibility into profitability. FlexiNex ERP brings purchasing, inventory, sales, order management, warehouse operations and financial accounting together, with the control you need to scale with confidence.'],
  flow=[('Suppliers','people'),('Purchase','cart'),('Warehouse','box'),('Sales orders','doc'),('Dispatch','truck'),('Accounts','ledger')],
  flow_t='From supplier to customer, on one platform',
  promises=[('Improve efficiency','Products, suppliers, customers, inventory and finances connected.'),
            ('Strengthen financial control','Outstanding payments, cash flow, pricing and margins in view.'),
            ('Accelerate growth','Expand across branches, warehouses and distribution networks.')],
  chal_t='Addressing your business challenges.', chal_l='What trading and distribution businesses commonly face.',
  chal=[('Inventory management','Hard to keep stock levels accurate across warehouses, branches and product categories.','box'),
        ('Procurement inefficiencies','Multiple suppliers, purchase prices, lead times and replenishment needs to manage.','cart'),
        ('Pricing & margin control','Keeping pricing consistent, customer discounts in check and margins healthy.','tag'),
        ('Order processing delays','Large volumes of enquiries, quotations, sales orders and dispatches.','clock'),
        ('Customer credit management','Credit limits, outstanding balances and overdue payments to monitor.','wallet'),
        ('Warehouse coordination','Stock transfers, goods receipts, picking, packing and dispatch to manage.','scan'),
        ('Limited business visibility','Hard to analyse product profitability, customer performance and stock movement.','search')],
  caps_t='How FlexiNex ERP helps your business.',
  caps=[('Inventory & warehouse management','Complete visibility of inventory across warehouses and business locations.','box',
         ['Product categories and stock movements','Batch and serial number tracking','Stock transfers between locations','Inventory valuation','Replenishment requirements']),
        ('Purchase & procurement management','Streamlined buying with better supplier control.','cart',
         ['Supplier management','Purchase requisitions and purchase orders','Goods receipts and purchase invoices','Supplier-wise pricing and purchase history','Outstanding purchase commitments']),
        ('Sales & order management','The complete sales cycle, from enquiry to invoice.','doc',
         ['Customer enquiries and quotations','Sales orders','Invoicing and returns','Pending order visibility','Customer commitments in view']),
        ('Pricing & customer management','Pricing, credit and customer records in one place.','tag',
         ['Customer-specific pricing','Discount structures','Credit limits and payment terms','Centralised customer records','Purchase history, outstanding balances and customer-wise sales']),
        ('Distribution & dispatch management','Sales, warehouse and dispatch teams working together.','truck',
         ['Stock allocation','Delivery documentation','Inter-branch transfers','Dispatch-related transactions','Timely order fulfilment']),
        ('Financial & accounting management','Purchasing, sales and inventory integrated with accounts.','ledger',
         ['Receivables and payables','Cash flow','Expenses','Inventory valuation','Overall business profitability']),
        ('Business intelligence & MIS','Meaningful business information for better decisions.','chart',
         ['Product-wise sales analysis','Stock ageing and inventory movement','Purchase trends','Customer profitability and supplier performance','Branch-wise business reports'])],
  models_t='Designed for different trading & distribution businesses.',
  models=[('Electrical & electronics distributors','','plug'),('Hardware & building material traders','','build'),
          ('Industrial tools & equipment suppliers','','gear'),('Fasteners & engineering products distributors','','link'),
          ('Paints & packaging material traders','','box'),('Furniture & furniture hardware dealers','','store'),
          ('FMCG & consumer goods distributors','','cart'),('Wholesale & import-export businesses','','globe')],
  why_t='Why choose FlexiNex ERP.',
  why=[('Integrated business management','Procurement, inventory, sales and finance on one platform.'),('Multi-warehouse visibility','Stock availability and movements across locations.'),
       ('Better procurement control','Improved supplier coordination and purchasing decisions.'),('Pricing & margin management','Control over customer pricing, discounts and profitability.'),
       ('Efficient order processing','Customer orders, invoicing and dispatch streamlined.'),('Financial transparency','Outstanding payments, cash flow and performance monitored.'),
       ('Scalable operations','Expansion across branches, warehouses and distribution networks.'),('Management insights','Timely, consolidated information for informed decisions.')],
  cta_t='Take your trading & distribution business further.',
  cta_l='Success depends on how efficiently you manage products, suppliers, customers, inventory and finances. FlexiNex ERP connects these functions, reduces complexity and gives you the visibility to grow.')

RICH['project-management'] = dict(
  art='erp', eyebrow='Industries · Project Management',
  headline='Plan better. Execute smarter. Deliver projects with confidence.',
  lead='Plan, execute, monitor and control your projects on one integrated platform, with full visibility over resources, costs, billing and financial performance.',
  tagline='One integrated platform for every project you run.',
  intro=['Managing projects requires effective coordination of people, materials, budgets, timelines and multiple activities. Without proper planning and continuous monitoring, businesses often run into delays, cost overruns, resource constraints and limited visibility into overall project performance.',
         'Disconnected systems and manual processes make it hard to track progress, control expenditure, manage resources and evaluate profitability. FlexiNex ERP connects project execution with procurement, inventory, resource management and financial operations, whether you run engineering projects, construction activities, infrastructure developments, industrial installations, maintenance contracts or client assignments.'],
  flow=[('Plan','cal'),('Budget','wallet'),('Resources','people'),('Materials','box'),('Execution','target'),('Billing & MIS','chart')],
  flow_t='Every stage of the project lifecycle, connected',
  promises=[('Execution control','Plan, execute, monitor and control every project.'),
            ('Cost visibility','Budgets, expenses and commitments tracked at every stage.'),
            ('Project profitability','Revenue, costs and profit evaluated project by project.')],
  chal_t='Addressing your business challenges.', chal_l='What businesses managing multiple projects commonly face.',
  chal=[('Project planning & scheduling','Hard to define activities, assign responsibilities, set timelines and track milestones.','cal'),
        ('Budget & cost control','Approved budgets are hard to monitor against actual expenditure and commitments.','wallet'),
        ('Resource management','Manpower, materials, machinery and equipment poorly allocated and utilised.','people'),
        ('Material & procurement coordination','Materials not available on time; project-specific buying is hard to manage.','cart'),
        ('Project progress monitoring','Little visibility into completed activities, pending tasks, progress and delays.','clock'),
        ('Expense tracking','Labour, material, subcontracting, travel and other costs are hard to consolidate.','invoice'),
        ('Project profitability','No consolidated view of project-wise revenue, expenditure, variations and profit.','chart')],
  caps_t='How FlexiNex ERP helps your business.',
  caps=[('Project planning & management','Structured project information and better coordination between project teams and management.','cal',
         ['Create and organise project records','Define project activities','Establish timelines','Assign responsibilities']),
        ('Project budgeting & cost control','Better financial control throughout the project lifecycle.','wallet',
         ['Prepare project budgets','Actual expenditure against approved estimates','Project-wise cost tracking','Budget variations identified early']),
        ('Resource & manpower management','Visibility into how people and equipment are used across projects.','people',
         ['Project manpower requirements','Resource allocation','Associated resource costs','Utilisation of personnel and equipment across projects']),
        ('Material & procurement management','Control over material consumption, stock utilisation and procurement costs.','box',
         ['Project material requirement planning','Procurement coordination','Inventory availability','Material issues against individual projects']),
        ('Project execution & progress monitoring','Delays and operational issues surfaced for management attention.','target',
         ['Project activities and work completion','Pending tasks','Execution status','Visibility into overall project progress']),
        ('Project expenses & financial management','A consolidated view of project expenditure, integrated with accounts.','ledger',
         ['Material costs','Labour expenses','Subcontracting charges','Travel and other operational costs','Integration with financial accounting']),
        ('Project billing & revenue management','Visibility into customer billing and project revenue.','invoice',
         ['Project-related billing information','Revenue from individual projects','Customer billing','Outstanding financial commitments']),
        ('Project-wise MIS & profitability','Consolidated information for informed business decisions.','chart',
         ['Budgets against actual expenditure','Project revenue','Resource utilisation','Project-wise profitability'])],
  models_t='Designed for different project-based businesses.',
  models=[('Construction & infrastructure companies','','build'),('Engineering & EPC contractors','','gear'),
          ('Industrial installation & maintenance companies','','wrench'),('Electrical & mechanical contractors','','plug'),
          ('Fabrication & manufacturing projects','','factory'),('Interior design & fit-out companies','','store'),
          ('IT & professional service providers','','brief'),('Equipment installation & commissioning companies','','tool'),
          ('Project-based trading & distribution businesses','','truck')],
  why_t='Why choose FlexiNex ERP.',
  why=[('Centralised project information','Activities, resources and transactions in one integrated platform.'),('Better budget control','Expenditure monitored against approved budgets and estimates.'),
       ('Resource optimisation','Better allocation and use of manpower, materials and equipment.'),('Procurement coordination','Project requirements connected with purchasing and inventory.'),
       ('Improved cost visibility','Expenses and financial commitments tracked at every stage.'),('Execution monitoring','Visibility into project progress and operational performance.'),
       ('Financial accountability','Project-wise revenue, costs and profitability evaluated.'),('Integrated business operations','Projects connected with finance, sales, purchase, stores and inventory.'),
       ('Scalable project management','Multiple projects and locations on one ERP platform.')],
  cta_t='Deliver projects with greater control and confidence.',
  cta_l='Successful projects need effective planning, seamless coordination, financial discipline and continuous monitoring. FlexiNex ERP connects your project operations with procurement, inventory, resources and accounts, across the whole project lifecycle.')

RICH['automotive'] = dict(
  art='erp', eyebrow='Industries · Automotive & Auto Components',
  headline='Drive operational excellence. Improve production efficiency. Accelerate growth.',
  lead='Procurement, inventory, production, quality, sales and finance on one integrated platform, for automotive component manufacturers, auto ancillaries, spare parts distributors and engineering businesses.',
  tagline='One integrated platform for automotive manufacturing.',
  intro=['The automotive and auto components industry demands precision, quality, timely production and efficient supply chain management. Complex manufacturing processes, multiple components, supplier relationships, inventory requirements and delivery commitments become harder to manage as operations expand. Disconnected systems and manual processes often lead to production delays, material shortages, inventory discrepancies, quality issues and limited visibility into manufacturing costs.',
         'FlexiNex ERP brings your key operations together on one integrated platform, streamlining procurement, inventory, production, quality management, sales and financial operations. Whether you are an automotive component manufacturer, auto ancillary, spare parts distributor or engineering business, it helps improve operational control, optimise resources and support sustainable growth.'],
  flow=[('Suppliers','people'),('Inventory','box'),('Production','factory'),('Quality','shield'),('Dispatch','truck'),('Accounts','ledger')],
  flow_t='From raw material to delivered part, connected',
  promises=[('Production efficiency','Better material planning and manufacturing coordination.'),
            ('Quality & traceability','Batch- and serial-wise identification across operations.'),
            ('Cost visibility','Production expenses and manufacturing profitability in view.')],
  chal_t='Addressing your business challenges.', chal_l='What automotive and auto component businesses commonly face.',
  chal=[('Inventory complexity','Large product varieties, components, raw materials and finished goods across locations.','box'),
        ('Production planning','Material availability, production schedules, BOM requirements and shop-floor activities to coordinate.','cal'),
        ('Supplier management','Timely procurement of quality materials while controlling purchase costs and supplier performance.','people'),
        ('Quality & traceability','Batch- and serial-wise identification and quality monitoring throughout operations.','shield'),
        ('Cost management','Raw material consumption, production expenses and manufacturing cost variations to track.','wallet'),
        ('Order fulfilment','Customer orders, delivery schedules and commitments managed without disrupting production.','truck'),
        ('Business visibility','Accurate information on production performance, inventory, sales and profitability.','search')],
  caps_t='How FlexiNex ERP helps your business.',
  caps=[('Inventory & warehouse management','Raw materials, components, semi-finished and finished goods, managed accurately.','box',
         ['Stock movement visibility','Batch and serial numbers','Warehouse transfers','Inventory valuation']),
        ('Production & manufacturing management','Improved manufacturing efficiency, from plan to finished goods.','factory',
         ['Production planning','BOM management','Material requirements and production orders','Material consumption','Work-in-progress and finished goods','Production costs']),
        ('Procurement & supplier management','Critical components and raw materials available on time.','cart',
         ['Purchase requisitions','Supplier records','Purchase orders and goods receipts','Purchase price variations','Procurement planning']),
        ('Quality & traceability management','Support for quality assurance and product traceability.','shield',
         ['Batch and serial number tracking','Visibility of materials and finished products','Quality inspection records','Material movement monitoring']),
        ('Sales & order management','Sales, production and warehouse teams working together.','doc',
         ['Customer enquiries and quotations','Sales orders','Invoicing and dispatch','Pending orders and delivery commitments']),
        ('Financial & cost management','Procurement, production, inventory and sales integrated with accounts.','ledger',
         ['Manufacturing costs','Operational expenses','Receivables and payables','Overall business profitability']),
        ('Business intelligence & MIS','Meaningful information for informed management decisions.','chart',
         ['Production performance','Material consumption','Inventory ageing','Purchase trends','Sales performance','Product-wise profitability'])],
  models_t='Designed for different automotive businesses.',
  models=[('Automotive component manufacturers','','factory'),('Auto ancillary industries','','gear'),
          ('Automobile spare parts manufacturers','','wrench'),('Automobile spare parts distributors','','truck'),
          ('Precision engineering & machining units','','target'),('Sheet metal & fabrication industries','','tool'),
          ('Plastic & rubber component manufacturers','','box'),('Automobile parts trading & wholesale businesses','','bag')],
  why_t='Why choose FlexiNex ERP.',
  why=[('Integrated operations','Procurement, production, inventory, sales and finance connected.'),('Production efficiency','Better material planning and manufacturing coordination.'),
       ('Inventory accuracy','Better control over components and finished goods.'),('Quality & traceability','Improved product identification and material tracking.'),
       ('Cost visibility','Production expenses and manufacturing profitability monitored.'),('Supply chain coordination','Stronger supplier management and customer fulfilment.'),
       ('Scalable business management','Expansion across warehouses and manufacturing locations.'),('Management insights','Consolidated operational and financial information.')],
  cta_t='Accelerate your automotive business.',
  cta_l='In an industry where precision, quality and timely delivery define success, every function has to work together. FlexiNex ERP connects manufacturing, procurement, inventory, sales and finance, helping you improve efficiency, strengthen control and build a competitive business.')

# ------------------------------------------------------------------ WEB DEVELOPMENT & MOBILITY (Digital Solutions & Technology Services)
# Content from "Digital Solutions & Technology Services" (client-supplied).
DIGI = dict(
  headline='Innovate. Develop. Transform your digital presence.',
  lead='Mobile applications, websites, custom web applications and integrations, designed around your business objectives and built to grow with you.',
  ov_t='Business ideas, turned into practical technology solutions.',
  ov=['In today\u2019s digital-first business environment, technology is essential for reaching customers, improving operational efficiency and creating new business opportunities. Businesses need reliable, scalable and user-friendly digital solutions that align with their objectives and evolving requirements.',
      'At FlexiNex Technologies, we transform business ideas into practical technology solutions through mobile application development, website development, customised web applications and related IT services.',
      'From establishing your digital presence to developing applications that simplify business processes, we help businesses use technology to improve productivity, enhance customer experiences and accelerate growth.'],
  services=[
    ('Website design & development','monitor','Websites',
     'A professional online presence with modern, responsive and user-friendly websites that reflect your brand and business identity.',
     ['Corporate and business websites','Responsive website design','E-commerce website development','Product and service portfolio websites','Website redesign, enhancement and maintenance']),
    ('Mobile application development','phone','Mobile apps',
     'Intuitive, feature-rich mobile applications that keep your business connected with customers, employees and business partners.',
     ['Android and iOS application development','Business and enterprise mobile applications','Customer and employee engagement applications','Custom mobile applications based on business requirements','API and third-party application integration']),
    ('Custom web application development','code','Web applications',
     'Customised web applications designed around your specific operational requirements, to simplify business processes.',
     ['Custom business applications','Workflow and process automation','Customer and vendor portals','Business dashboards and reporting applications','Database-driven web applications','Integration with existing business systems']),
    ('API & system integration','plug','Integrations',
     'Different applications and business platforms connected into one unified, efficient technology environment.',
     ['API development and integration','ERP and third-party application integration','Payment gateway integration','E-commerce platform integration','Data exchange and synchronisation solutions']),
    ('Application maintenance & support','shield','Maintenance & support',
     'Digital applications that stay reliable, efficient and aligned with your changing business needs.',
     ['Website and application maintenance','Bug fixing and performance optimisation','Application upgrades and enhancements','Technical troubleshooting and support','Ongoing maintenance services'])],
  why=[('Business-focused approach','Technology solutions aligned with your business objectives.','target'),
       ('Customised development','Applications designed around your unique requirements.','code'),
       ('User-friendly solutions','A focus on functionality, usability and customer experience.','people'),
       ('Seamless integration','Your applications connected with existing business systems.','plug'),
       ('Scalable technology','Solutions that evolve as your business grows.','chart'),
       ('Continued support','Assistance beyond development and deployment.','shield')],
)

def _sk(cls='', w=''):
    # skeleton line used inside the device mock-ups
    st = f' style="width:{w}"' if w else ''
    return f'<i class="sk {cls}"{st}></i>'

def dx_scenes():
    # Browser scenes (laptop) and phone scenes, one per service. Purely illustrative UI, no data.
    b = [
      # 1 website
      '<div class="bs b1"><div class="b1-nav"><span class="lg"></span>' + _sk('', '9%') + _sk('', '9%') + _sk('', '9%') + '<span class="cta"></span></div>'
      '<div class="b1-hero"><div>' + _sk('xl', '82%') + _sk('xl', '58%') + _sk('', '70%') + '<span class="btnk"></span></div><div class="b1-art"></div></div>'
      '<div class="b1-cards">' + ''.join(f'<div class="c" style="--d:{k}"><span class="ic"></span>{_sk("", "70%")}{_sk("", "50%")}</div>' for k in range(3)) + '</div></div>',
      # 0 mobile apps: app admin
      '<div class="bs b0"><div class="b0-side">' + ''.join(_sk('', w) for w in ['70%','55%','62%','48%']) + '</div><div class="b0-main">'
      + _sk('h', '40%') + ''.join(f'<div class="row" style="--d:{k}"><span class="av"></span>{_sk("", "38%")}{_sk("pill", "")}</div>' for k in range(5)) + '</div></div>',
      # 2 custom web apps: dashboard
      '<div class="bs b2"><div class="b2-side">' + ''.join(f'<span class="{"on" if k == 1 else ""}"></span>' for k in range(6)) + '</div><div class="b2-main">'
      '<div class="kpis">' + ''.join(f'<div style="--d:{k}">{_sk("", "50%")}{_sk("big", "70%")}</div>' for k in range(3)) + '</div>'
      '<div class="b2-grid"><div class="bars">' + ''.join(f'<b style="--h:{h}%;--d:{k}"></b>' for k, h in enumerate([42, 64, 50, 78, 58, 88, 70])) + '</div>'
      '<div class="tbl">' + ''.join(f'<div style="--d:{k}">{_sk("", "60%")}<span class="st"></span></div>' for k in range(4)) + '</div></div></div></div>',
      # 3 API & integration: hub and spokes
      '<div class="bs b3"><svg viewBox="0 0 400 230" preserveAspectRatio="none" aria-hidden="true">'
      + ''.join(f'<path id="dxp{k}" d="M200 115 L{x} {y}"/>' for k, (x, y) in enumerate([(70, 50), (330, 50), (70, 180), (330, 180)]))
      + ''.join(f'<circle r="3.2" class="pk"><animateMotion dur="{2.2 + k * .35}s" repeatCount="indefinite" keyPoints="{"0;1" if k % 2 else "1;0"}" keyTimes="0;1" calcMode="linear"><mpath href="#dxp{k}"/></animateMotion></circle>' for k in range(4))
      + '</svg><div class="hub"><span>Your application</span></div>'
      + ''.join(f'<div class="node n{k}"><span>{t}</span></div>' for k, t in enumerate(['ERP', 'Payment gateway', 'E-commerce', 'Third-party apps'])) + '</div>',
      # 4 maintenance & support: status board
      '<div class="bs b4"><div class="b4-head">' + _sk('h', '34%') + '<span class="ok">All systems running</span></div>'
      + ''.join(f'<div class="st-row" style="--d:{k}"><span class="dot"></span><em>{t}</em><span class="pill">Operational</span></div>' for k, t in enumerate(['Website', 'Mobile app', 'Web application', 'Integrations']))
      + '<div class="deploy"><em>Enhancement release</em><span class="track"><span></span></span></div></div>',
    ]
    p = [
      '<div class="ps p1"><div class="p1-nav"><span class="lg"></span><span class="burger"></span></div>' + _sk('xl', '86%') + _sk('xl', '60%') + '<span class="btnk"></span><div class="p1-art"></div>'
      + ''.join(f'<div class="c" style="--d:{k}"></div>' for k in range(2)) + '</div>',
      '<div class="ps p0"><div class="p-top">' + _sk('', '46%') + '<span class="av"></span></div><div class="p-card"></div>'
      + ''.join(f'<div class="p-row" style="--d:{k}"><span class="ic"></span>{_sk("", "58%")}</div>' for k in range(3)) + '<div class="p-tabs"><span class="on"></span><span></span><span></span><span></span></div></div>',
      '<div class="ps p2">' + _sk('h', '62%') + ''.join(f'<div class="flow" style="--d:{k}"><span class="ic"></span><div>{_sk("", "70%")}{_sk("", "45%")}</div><span class="chk"></span></div>' for k in range(3)) + '<span class="btnk wide"></span></div>',
      '<div class="ps p3">' + _sk('h', '55%') + ''.join(f'<div class="sync" style="--d:{k}"><span class="spin"></span>{_sk("", "55%")}</div>' for k in range(4)) + '</div>',
      '<div class="ps p4">' + _sk('h', '50%') + ''.join(f'<div class="note" style="--d:{k}"><span class="ic"></span><div>{_sk("", "75%")}{_sk("", "50%")}</div></div>' for k in range(3)) + '</div>',
    ]
    return ''.join(b), ''.join(p)

def digital_page(i):
    d = DIGI
    contact = '~/contact.html?industry=' + i['id']
    hero = page_hero([('Home', '~/index.html'), ('Industries', '~/industries.html'), (i['name'], '')], 'Digital Solutions & Technology Services',
        d['headline'], d['lead'],
        btn('Discuss your project', contact, 'light') + '<a href="#services" class="btn-o">Explore services</a>',
        silk='indigo', shift='.4', short=True, art='platform')

    ribbon = ''.join(f'<button type="button" class="dx-chip r" data-go="{k}"><span class="ic">{ic(icn)}</span>{E(short)}</button>' for k, (t, icn, short, s, b) in enumerate(d['services']))
    ov = ('<section class="sec"><div class="wrap"><div class="ov"><span class="eyebrow r">Overview</span>'
          f'<h2 class="h2 r">{E(d["ov_t"])}</h2><div class="ov-cols c3">' + ''.join(f'<p class="lead r">{E(p)}</p>' for p in d['ov']) + '</div></div>'
          f'<div class="dx-ribbon">{ribbon}</div></div></section>')

    n = len(d['services'])
    tabs = ''.join(
        f'<div class="dx-item{" on" if k == 0 else ""}" data-i="{k}">'
        f'<button type="button" role="tab" id="dx-t{k}" aria-selected="{"true" if k == 0 else "false"}" aria-controls="dx-stage" tabindex="{0 if k == 0 else -1}">'
        f'<span class="n">{k+1:02d}</span><span class="ic">{ic(icn)}</span><span class="t">{E(t)}</span><i class="bar"></i></button>'
        f'<div class="dx-body"><div><p>{E(s)}</p><ul>' + ''.join(f'<li>{ic("check", sw="2.4")}{E(x)}</li>' for x in b) + '</ul></div></div></div>'
        for k, (t, icn, short, s, b) in enumerate(d['services']))
    bscenes, pscenes = dx_scenes()
    stage = ('<div class="dx-stage" id="dx-stage" data-s="0" role="tabpanel" aria-live="polite"><div class="dx-glow"></div><div class="dx-tilt">'
             '<div class="dx-browser"><div class="dx-bar"><i></i><i></i><i></i><span class="dx-url"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>https://flexinextechnologies.com/</span></div>'
             f'<div class="dx-screen">{bscenes}</div></div>'
             f'<div class="dx-phone"><span class="notch"></span><div class="dx-pscreen">{pscenes}</div></div>'
             '</div></div>')
    services = ('<section class="sec paper" id="services"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">What we build</span>'
        '<h2 class="h2 r">Our digital solutions &amp; services.</h2></div><p class="lead r">Five services, from your first website to applications your whole business runs on. Select one to see it in action.</p></div>'
        f'<div class="dx r" data-dx><div class="dx-list" role="tablist" aria-label="Services">{tabs}</div>{stage}</div></div></section>')

    why = ('<section class="sec"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">Why FlexiNex Technologies</span>'
        '<h2 class="h2 r">Why choose FlexiNex Technologies.</h2></div><p class="lead r">One team for design, development, integration and ongoing support.</p></div>'
        '<div class="spot-grid">' + ''.join(f'<div class="spot-card r"><span class="ic">{ic(icn)}</span><span class="wn">{k+1:02d}</span><h3>{E(t)}</h3><p>{E(s)}</p></div>' for k, (t, s, icn) in enumerate(d['why'])) + '</div></div></section>')

    cta = cta_band(title='Have a website, app or integration in mind?',
                   lead='From establishing your digital presence to applications that simplify business processes, tell us what you need and we will show you how we would build it.')
    cta = cta.replace('~/contact.html"', contact.replace('&', '&amp;') + '"').replace('Book a demo</span><h2>', 'Talk to us</span><h2>').replace('>Book a demo<', '>Discuss your project<')
    page(f'industries/{i["id"]}/index.html', i['name'] + ' — FlexiNex Technologies',
         'FlexiNex Technologies digital services: mobile application development, website design and development, custom web applications, API and system integration, and application maintenance and support.',
         hero + ov + services + why + cta, current='industries.html')

NUM_WORDS = {5:'Five',6:'Six',7:'Seven',8:'Eight',9:'Nine',10:'Ten'}

def rich_industry_page(i):
    d = RICH[i['id']]
    contact = '~/contact.html?industry=' + i['id'] + '&modules=' + ','.join(i['mods'])
    hero = page_hero([('Home', '~/index.html'), ('Industries', '~/industries.html'), (i['name'], '')], d['eyebrow'], d['headline'], d['lead'],
        btn('Request a personalised demo', contact, 'light') + '<a href="#capabilities" class="btn-o">Explore capabilities</a>',
        silk='indigo', shift='.4', short=True, art=d['art'])

    n = len(d['flow'])
    nodes = ''.join(f'<li style="--i:{k}"><span class="fv-ic">{ic(k2)}</span><b>{E(t)}</b></li>' for k, (t, k2) in enumerate(d['flow']))
    prom = ''.join(f'<div class="fv-p"><span>0{k+1}</span><h4>{E(t)}</h4><p>{E(s)}</p></div>' for k, (t, s) in enumerate(d['promises']))
    intro = ('<section class="sec"><div class="wrap">'
        '<div class="ov"><span class="eyebrow r">Overview</span>'
        f'<h2 class="h2 r">{E(d["tagline"])}</h2><div class="ov-cols">' + ''.join(f'<p class="lead r">{E(p)}</p>' for p in d['intro']) + '</div></div>'
        f'<div class="flowv r" style="--n:{n}"><canvas class="gl" data-silk="indigo" data-shift=".25"></canvas>'
        f'<div class="fv-h"><span class="eyebrow" style="color:#c7d2fe">How it connects</span><h3>{E(d["flow_t"])}</h3></div>'
        f'<ol class="fv-track">{nodes}</ol><div class="fv-ps">{prom}</div></div></div></section>')

    cards = ''.join(f'<div class="pain r"><span class="pn">{k+1:02d}</span><span class="ic">{ic(k2)}</span><h3>{E(t)}</h3><p>{E(s)}</p></div>' for k, (t, s, k2) in enumerate(d['chal']))
    if len(d['chal']) % 4:
        cards += '<a class="pain pain-cta r" href="#capabilities"><h3>See how FlexiNex ERP solves these</h3><span class="lc-go">' + ic('arrow', sw='2') + '</span></a>'
    chal = ('<section class="sec paper"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">The challenge</span>'
        f'<h2 class="h2 r">{E(d["chal_t"])}</h2></div><p class="lead r">{E(d["chal_l"])}</p></div><div class="pains">{cards}</div></div></section>')

    tabs = ''.join(f'<button type="button" role="tab" id="cx-t{k}" aria-controls="cx-p{k}" aria-selected="{"true" if k == 0 else "false"}" class="{"on" if k == 0 else ""}">'
                   f'<span class="n">{k+1:02d}</span><span class="t">{E(t)}</span><i class="bar"></i></button>' for k, (t, s, k2, b) in enumerate(d['caps']))
    panels = ''.join(f'<div class="capx-p{" on" if k == 0 else ""}" role="tabpanel" id="cx-p{k}" aria-labelledby="cx-t{k}">'
                     f'<div class="capx-h"><span class="ic">{ic(k2)}</span><span class="capx-n">{k+1:02d} / {len(d["caps"]):02d}</span></div>'
                     f'<h3>{E(t)}</h3><p>{E(s)}</p><ul>' + ''.join(f'<li>{ic("check", sw="2.4")}{E(x)}</li>' for x in b) + '</ul></div>'
                     for k, (t, s, k2, b) in enumerate(d['caps']))
    caps = ('<section class="sec" id="capabilities"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">Our solution</span>'
        f'<h2 class="h2 r">{E(d["caps_t"])}</h2></div><p class="lead r">{NUM_WORDS.get(len(d['caps']), len(d['caps']))} connected capabilities on one database. Select one to see what it covers.</p></div>'
        f'<div class="capx r" data-capx><div class="capx-list" role="tablist" aria-label="Capabilities">{tabs}</div><div class="capx-ps">{panels}</div></div></div></section>')

    cmp = ''
    if d.get('cmp'):
      (a_t, a_i, a_l), (b_t, b_i, b_l) = d['cmp']
      col = lambda key, t, k2, l: (f'<div class="cmp-col" data-side="{key}"><div class="cmp-h"><span class="ic">{ic(k2)}</span><h3>{E(t)}</h3></div><ul>'
                                   + ''.join(f'<li style="--i:{j}">{ic("check", sw="2.4")}{E(x)}</li>' for j, x in enumerate(l)) + '</ul></div>')
      cmp = ('<section class="sec paper"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">Two sides</span>'
          f'<h2 class="h2 r">{E(d["cmp_t"])}</h2></div><p class="lead r">{E(d["cmp_l"])}</p></div>'
          f'<div class="cmp r" data-cmp data-on="a"><div class="cmp-sw" role="group" aria-label="Choose a focus">'
          f'<button type="button" data-s="a" aria-pressed="true">{E(a_t)}</button><button type="button" data-s="b" aria-pressed="false">{E(b_t)}</button><i class="knob"></i></div>'
          f'<div class="cmp-cols">{col("a", a_t, a_i, a_l)}{col("b", b_t, b_i, b_l)}</div></div></div></section>')

    mcards = ''.join(f'<div class="model r"><span class="ic">{ic(k2)}</span><div><h3>{E(t)}</h3>{f"<p>{E(s)}</p>" if s else ""}</div></div>' for t, s, k2 in d['models'])
    m3 = len(d['models']) % 4 and not len(d['models']) % 3
    if len(d['models']) % 4 and not m3:
        mcards += f'<a class="model model-cta r" href="{contact}"><div><h3>Something different?</h3><p>Tell us how your business runs.</p></div><span class="lc-go">{ic("arrow", sw="2")}</span></a>'
    models = (f'<section class="sec{"" if cmp else " paper"}"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">Who it is for</span>'
        f'<h2 class="h2 r">{E(d["models_t"])}</h2></div><p class="lead r">FlexiNex ERP is configured around the operational requirements of each business model.</p></div>'
        f'<div class="models{" c3" if m3 else ""}">{mcards}</div></div></section>')

    wcards = ''.join(f'<div class="why-i r"><span class="wn">{k+1:02d}</span><h3>{E(t)}</h3><p>{E(s)}</p></div>' for k, (t, s) in enumerate(d['why']))
    w3 = len(d['why']) % 4 and not len(d['why']) % 3
    if len(d['why']) % 4 and not w3:
        wcards += f'<a class="why-i why-cta r" href="{contact}"><h3>See it on your own processes</h3><span class="tlink">Book a demo {ic("right", sw="2")}</span></a>'
    why = ('<section class="sec dark why-sec"><div class="wrap"><div class="head-row"><div><span class="eyebrow r">Why FlexiNex ERP</span>'
        f'<h2 class="h2 r">{E(d["why_t"])}</h2></div><p class="lead r">Business outcomes, not just software features.</p></div>'
        f'<div class="whys{" c3" if w3 else ""}">{wcards}</div></div></section>')

    body = hero + intro + chal + caps + cmp + models + why + cta_band(title=E(d['cta_t']), lead=E(d['cta_l']), mods=','.join(i['mods']))
    page(f'industries/{i["id"]}/index.html', i['name'] + ' ERP — FlexiNex Technologies',
         'FlexiNex ERP for ' + i['name'].lower() + ': ' + d['lead'], body, current='industries.html')

def industry_page(i):
    """Detail page for every industry except manufacturing (which has its own richer page)."""
    names = {p['slug']: p for p in PRODUCTS}
    first = i['name'].split(' ')[0].lower()
    contact = '~/contact.html?industry=' + i['id'] + '&modules=' + ','.join(i['mods'])
    hero = page_hero([('Home', '~/index.html'), ('Industries', '~/industries.html'), (i['name'], '')], 'Industries · ' + i['name'],
        i['name'] + ', run on one connected system.', i['short'] + ' FlexiNex is configured around how your business already works.',
        btn('Book a ' + first + ' demo', contact, 'light') + '<a href="#how" class="btn-o">How FlexiNex helps</a>',
        silk='indigo', shift='.4', short=True, art=i['mods'][0])
    chal = ''.join(f"<li>{ic('x', sw='2.2')}{c}</li>" for c in i['chal'])
    solv = ''.join(f"<li>{ic('check', sw='2.4')}{s}</li>" for s in i['solv'])
    how = ('<section class="sec" id="how"><div class="wrap">'
        '<div class="head-row"><div><span class="eyebrow r">The fit</span><h2 class="h2 r">From everyday friction to one clear system.</h2></div>'
        '<p class="lead r">The problems we hear most often in ' + E(i['name'].lower()) + ', and how FlexiNex addresses each one.</p></div>'
        f'<div class="ind-block r" style="margin:0"><div class="chal"><h4>Common challenges</h4><ul>{chal}</ul></div>'
        f'<div class="solv"><h4>How FlexiNex helps</h4><ul>{solv}</ul></div></div></div></section>')
    mods = ''.join(f'<a class="card spot r" href="~/{names[m]["url"]}"><span class="ic">{ic(names[m]["icon"])}</span><h3>{names[m]["label"]}</h3><p>{E(names[m]["tag"])}</p></a>' for m in i['mods'])
    modsec = ('<section class="sec paper"><div class="wrap">'
        '<div class="head-row"><div><span class="eyebrow r">Recommended modules</span><h2 class="h2 r">Where most ' + E(first) + ' businesses start.</h2></div>'
        '<p class="lead r">Every module shares one database, so you can begin with these and add more whenever you are ready.</p></div>'
        f'<div class="grid g3">{mods}</div></div></section>')
    others = ''.join(f'<a href="{ind_href(o)}" class="ind-link r"><span class="ic">{ic(o["icon"])}</span><b>{o["name"]}</b>{ic("arrow", sw="2")}</a>' for o in INDUSTRIES if o['id'] != i['id'])
    other = ('<section class="sec"><div class="wrap"><span class="eyebrow r">Other industries</span>'
        f'<div class="ind-more">{others}</div></div></section>')
    body = hero + how + modsec + other + cta_band(title='See FlexiNex set up for ' + E(i['name'].lower()) + '.', mods=','.join(i['mods']))
    page(f'industries/{i["id"]}/index.html', i['name'] + ' — FlexiNex Technologies',
         'FlexiNex for ' + i['name'].lower() + ': ' + i['short'], body, current='industries.html')

def industry_pages():
    for i in INDUSTRIES:
        if i.get('svc'):
            digital_page(i)
        elif i['id'] in RICH:
            rich_industry_page(i)
        elif i['id'] != 'manufacturing':
            industry_page(i)
    # Professional Services became Automotive & Auto Components
    os.makedirs('industries/services', exist_ok=True)
    open('industries/services/index.html', 'w').write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Automotive & Auto Components — FlexiNex Technologies</title>'
        '<link rel="canonical" href="../automotive/"><meta http-equiv="refresh" content="0; url=../automotive/"></head><body><a href="../automotive/">Automotive &amp; Auto Components</a></body></html>')
    # Education was removed from the industry list; send its old address to the overview
    os.makedirs('industries/education', exist_ok=True)
    open('industries/education/index.html', 'w').write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Industries — FlexiNex Technologies</title>'
        '<meta http-equiv="refresh" content="0; url=../../industries.html"></head><body><a href="../../industries.html">Industries</a></body></html>')
    # old address for Project Management (was Construction & Projects)
    os.makedirs('industries/construction', exist_ok=True)
    open('industries/construction/index.html', 'w').write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Project Management — FlexiNex Technologies</title>'
        '<link rel="canonical" href="../project-management/"><meta http-equiv="refresh" content="0; url=../project-management/"></head>'
        '<body><a href="../project-management/">Project Management</a></body></html>')
    # keep the old manufacturing address working
    open('industries/manufacturing.html', 'w').write('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><title>Manufacturing — FlexiNex Technologies</title>'
        '<link rel="canonical" href="manufacturing/"><meta http-equiv="refresh" content="0; url=manufacturing/"></head>'
        '<body><a href="manufacturing/">Manufacturing</a></body></html>')

def notfound():
    body = f'''<section class="nf"><div><div class="big">404</div><h1 class="h2" style="margin-inline:auto">This page took a different route.</h1><p class="lead" style="margin:0 auto 2rem">The page you're looking for doesn't exist or has moved.</p>
    <div class="btns" style="justify-content:center">{btn("Back to home","~/index.html")}<a href="~/products.html" class="btn-o">Explore products</a></div></div></section>'''
    page('404.html','Page not found — FlexiNex Technologies','Page not found.', body)

# ------------------------------------------------------------------ run
if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT,'assets','js'), exist_ok=True)
    with open(os.path.join(ROOT,'assets','js','data.js'),'w',encoding='utf-8') as f:
        f.write('/* Generated by tools/build.py — edit content there, then re-run the build. */\nwindow.FX = ' + json.dumps(DATA_JS, ensure_ascii=False, indent=1) + ';\n')
    home(); products_page(); [product_page(p) for p in PRODUCTS]; industries_page(); manufacturing_page(); industry_pages(); projects_page(); about_page(); contact_page(); notfound()
    print('Built', 7 + len(PRODUCTS), 'pages')

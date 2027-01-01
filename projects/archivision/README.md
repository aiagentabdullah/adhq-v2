# ArchiVision AI · 2D Studio

Arabic-first 2D architectural concept-planning workspace inside Abdullah Darwish AI Company HQ.

## Rebuilt 2D scope

- Project intake for villas/homes, apartments, chalets, schools, farms/agricultural buildings, restaurants, offices, retail, warehouses, hotels, clinics, mosques, gyms, kindergartens, workshops, libraries, event halls and custom buildings.
- Area-first generation, with optional explicit width and depth. Explicit dimensions must match the entered area within 1%; the calculated width × depth becomes the canonical project area. Selected brief keywords can add extra requested spaces such as a majlis, laundry room, prayer room, maid room, store or private office.
- Three alternative zoning concepts for each brief, with the ground floor shown in this first 2D iteration.
- Independent visibility controls for architecture, dimensions, furniture, site plan, conceptual electrical layout, and conceptual plumbing/drainage layout.
- Room-area schedule, overall dimensions, room labels, north indicator, drawing sheet and schematic symbols.
- 2D editing tools for selecting/moving rooms, adding schematic walls, snapping doors/windows to nearby room boundaries, and editing room coordinates and dimensions. Internal door symbols are generated from detected shared room edges; generated windows are placed on an exterior edge.
- Mobile navigation: two-finger pinch to zoom and two-finger drag to pan; one-finger touch remains available for selecting/editing. Desktop navigation supports wheel zoom and dragging empty canvas. Includes undo/redo, local browser save/restore, SVG export and browser print-to-PDF.
- Basic project-type room programs and initial code-review checklist mapped to the official Saudi Building Code family: SBC 201, SBC 401, SBC 501, SBC 601/602, SBC 701/702, SBC 801 and, where applicable, SBC 1101/1102.
- Free, local rule-based generation. No paid APIs or subscriptions are integrated.

## Important technical limitations

This version is a rule-based concept zoning tool, not a generative AI architect, CAD/BIM authoring system, structural design package, or permit-ready drawing system. The three concepts are different zoning arrangements, not independently engineered architectural solutions. It does not certify setbacks, occupancy loads, fire egress compliance, accessibility, structural members, HVAC loads, electrical demand, pipe sizing, drainage slopes, or hydraulic/photometric performance. Electrical and plumbing symbols are indicative placeholders only; they are not construction routing or circuit design. The site boundary, setback, driveway and parking geometry are indicative and must be reconciled with a survey and local planning controls. Wall junctions, openings and room geometry are still a lightweight SVG model rather than a complete parametric CAD/BIM model.

Saudi Building Code references are a checklist for professional review, not an automated compliance verdict. Applicable code parts depend on occupancy, height, building classification, project location, and current authority requirements. Final plans require verification and approval by a Saudi-licensed engineering office and the competent authority.

## Official reference

- [Saudi Building Code 2024 portal](https://sbc.gov.sa/Ar/BC/Pages/BuildingCode/BC.aspx?year=2024)

## Run

Open `index.html` through the HQ project link or a static web server. No build step is required.

## Added engineering-oriented 2D tools

- Click-to-place furniture catalog (sofas, beds, dining tables, desks, wardrobes, kitchen units, toilets and showers) with a live furniture schedule; select and drag pieces, rotate by 90°, or click-to-delete with the delete tool. Furniture placement and movement prevent overlapping pieces.
- Site envelope, setback line, and indicative parking bays. When survey dimensions are omitted, the site is a clearly assumed envelope around the building, not a surveyed parcel.
- Wall drawing is orthogonalized and uses an editable thickness field (8–40 cm); room moves and dimension edits are rejected when they create room overlap.
- Configurable door/window widths and a live opening schedule. Openings still snap to room edges and require manual verification of wall continuity, swing, fire rating and clear width.
- A conceptual distribution board and circuit labels for lighting/socket points, plus type-based occupancy prompts in the Saudi-code review checklist.
- Quantity schedule exposes assumptions (3 m wall height, 20 cm external wall, 15 cm partitions, indicative opening heights) and computes preliminary floor, wall, plaster and point counts from the plan. External wall deductions now count only doors/windows located on the building perimeter, not internal doors.

These features improve the editable concept model; they do not constitute coordinated construction drawings. Electrical load calculations, protection/earthing, hydraulic calculations, pipe diameter and drainage slope verification, fire/egress calculations, licensed SBC interpretation, surveyed plot/setback validation, and detailed BIM wall junction resolution remain professional-engineering tasks. Site setback and parking geometry are illustrative until a survey and local planning controls are supplied.

## Architectural refinement

- Each proposal includes a dedicated circulation spine with configurable clear width and independent visibility.
- Wall thickness is split into external walls and internal partitions. Dimensions distinguish external face-to-face, wall-axis, facade segment and estimated internal clear room spans.
- Door symbols show wall breaks, door leaves and quarter-circle swing arcs. Window symbols use paired frame/glazing lines with sill-height metadata.
- The local architect helper applies a limited set of Arabic commands directly to the open plan: corridor width, wall thickness, door/window nominal widths, adding a window to a named exterior room, dimension visibility, undo/redo and local save. It does not send project data externally. It is a command-driven first version, not yet a general-purpose conversational AI.
- Planning assumptions, not universal legal minima: target clear corridor 1.20 m, external wall 0.20 m, internal partition 0.15 m, nominal entrance door leaf 1.00 m (to support, but not guarantee, a 0.90 m clear opening), nominal window 1.80 m and sill 0.90 m. Actual clear door opening depends on frame/leaf; window sizing depends on daylight, ventilation, facade and occupancy; wall assemblies depend on structural, thermal, acoustic and fire requirements.
- References: Saudi Building Code 2024 SBC 201; Saudi Residential Building Code SBC 1101/1102; Riyadh City Accessibility Code. References inform preliminary prompts only and do not constitute automated compliance verification.

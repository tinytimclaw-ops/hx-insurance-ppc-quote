# Holiday Extras Travel Insurance PPC Landing Page

A conversion-focused PPC landing page with an embedded multi-step quote journey for Holiday Extras travel insurance.

## Features

- **On-page quote form** - Full quote journey embedded directly on the page
- **5-step flow** - Cover type → Destination → Dates → Travellers → Medical screening
- **Single trip focus** - Primary conversion path with subtle annual upsell
- **HAPI API integration** - Background certificate generation
- **Medical screening** - Smart routing based on medical conditions
- **HX brand styling** - Purple (#542E91), yellow accents, Nunito font
- **Mobile responsive** - Optimized for all devices
- **Clean, minimal design** - High-intent PPC focused, not cluttered

## Quote Flow

1. **Cover Type** - Choose between Single Trip (featured) or Annual Multi-Trip (upsell)
2. **Destination** - Select region with dynamic sub-questions for Europe/Worldwide
3. **Dates** - Travel start/end dates (auto-calculated for annual)
4. **Travellers & Cost** - Number of travellers, details, and holiday cost per person
5. **Medical Screening** - Two-question health check with smart routing

## Technical Details

- Calls HAPI API (`https://hapi.holidayextras.co.uk/insurance/certificates/new`)
- Generates certificate ID in background after step 4
- Routes to medical screening or standard search based on responses
- Agent code from URL parameter (default: WT411)
- All dates, traveller details, and destination IDs follow HAPI spec

## URL Parameters

- `agent` - Agent code (default: WT411)

## Example URLs

- Default: `?agent=WT411`
- Custom agent: `?agent=ABC123`

## Technologies

- HTML5
- CSS3 (Grid, Flexbox, Animations)
- Vanilla JavaScript (ES6+)
- Nunito font (Google Fonts)
- HAPI API integration

## Live Demo

[View on GitHub Pages](#)

# Bikebid Frontend

React + Vite + TypeScript frontend for the **Bikebid** bike auction platform.

Adapted from the Carbid frontend and aligned with the `bikebid-be` Rails 8 API
backend (PostgreSQL, Devise + JWT, Solid Queue / Cache / Cable, ActionCable
for real-time bidding).

## Stack

- React 18 + Vite + TypeScript
- Redux Toolkit (slices in `src/redux/slices/`)
- Tailwind CSS
- React Router
- Axios (with JWT interceptor in `src/config/axiosInstance.ts`)
- ActionCable client (`src/lib/actionCable.ts`) for live bid updates

## Backend pairing

This frontend talks to the `bikebid-be` Rails API. Default base URL is read
from `VITE_API_BASE_URL`. Bike model fields (`engine_cc`, `bike_type`,
`fuel_type`, `transmission`) match the backend schema — see
`src/types/index.ts`.

## Setup

```bash
npm install
cp .env.example .env   # then set VITE_API_BASE_URL=http://localhost:3000/api/v1
npm run dev
```

## Bike types supported

scooter, commuter, cruiser, sports, adventure, electric, cafe_racer, offroad
(petrol / electric / hybrid).

## What changed vs Carbid FE

- `Car` → `Bike` across models, slices, components, routes
- New fields: `engine_cc`, `bike_type`, `fuel_type`
- Transmission expanded: `manual | automatic | cvt | na`
- Branding text: CarBid → BikeBid
- File renames: `CarCard` → `BikeCard`, `AddCar` → `AddBike`,
  `seller/car/` → `seller/bike/`, `CarDetails` → `BikeDetails`,
  `CarsTab` → `BikesTab`, etc.
- API endpoints: `/cars` → `/bikes`, `car_questions` → `bike_questions`,
  `bundle_cars` → `bundle_bikes`, `liked_cars` → `liked_bikes`

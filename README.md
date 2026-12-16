**FloodGuard AI** — Flood Early Warning System for Calabar

> Anticpate the floods

Live Demo: https://lovable.dev/preview/yz11hAbqtimiQCXcn82Hh45CIJ6ZBrR2

**1. What The Project Does**

FloodGuard AI is a community-powered flood early warning system for Calabar, Nigeria.

**The Problem:**
In Calabar, floods don't happen because of rain alone. They happen because drainages are blocked with plastic, sand and refuse, and authorities might not know which drainage to clear first. Residents get no warning until water is already inside their houses.

**What We Built**:
FloodGuard AI turns every phone into a flood sensor.

A resident sees a blocked drainage → Takes a photo and reports it in the app → AI analyses the photo to score how blocked it is → The app checks real rainfall forecast, past flood history in that area, and social media panic posts → It gives an instant Total Flood Risk Score (0-100%).

If risk is HIGH, the area is flagged on the Authority Dashboard so officials can clear that drainage FIRST, before the flood happens.

**Who Uses It:**
- Residents: Report blocked drainages and check if their area will flood
- Authorities / Community Leaders: See all reports sorted by Highest Risk First and decide what to clear
- Everyone: Get flood alerts before it rains

Example:
- Marian Road: 85% blocked + 48mm rain + 3 past floods + 5 panic posts = **92% HIGH - Flood Likely**
- Goldie: 15% blocked + 10mm rain + 0 past floods + 0 posts = **18% LOW - Safe For Now**

**2. How To Run It**

Run The Live Link: https://lovable.dev/preview/yz11hAbqtimiQCXcn82Hh45CIJ6ZBrR2

3. **Features Built During The Sprint**

**Feature 1: Home Page**
Hero section explaining the problem2 main actions: Report Blocked Drainage + Check Flood RiskHow It Works in 3 stepsRisk colour guide: Green = LOW, Yellow = MEDIUM, Red = HIGH

**Feature 2: Report Blocked Drainage Page**
Select area from Calabar areas: Marian Road, Watt Market, Atimbo, 8 Miles, Goldie, Calabar SouthUpload photo of blocked drainageWrite description of blockageSubmit → Get instant Result Card with:Drainage Blockage ScoreRainfall (from Open-Meteo)Past Floods countSocial Posts countTotal Flood Risk % + AdviceLoading state: "Gemini AI is analysing your photo..."

**Feature 3: Check Flood Risk Page (No Photo Needed)**
Select any area without uploading a photoFetch real 7-day rainfall forecast from Open-MeteoShow Total Flood Risk + 7-day rainfall chartWorks for users who just want to know: "Will my area flood today?"

**Feature 4: Authority Dashboard Page**
For government officials and community leadersTop stats: Total Reports, High Risk, Medium Risk, Low Risk, ClearedPriority List Table sorted by Highest Flood Risk FirstColumns: Photo, Area, Blockage, Rainfall, Past Floods, Social Posts, Total Risk, Status, ActionFilter: All / High Risk / Medium Risk / Low Risk / ClearedButton: Mark as Cleared (updates status in Supabase)Button: Send Flood Alert to High Risk Areas

**Feature 5: My Dashboard Page**
For normal usersMy Profile: Profile picture, Name, Location, Phone, Edit Profile buttonStats: My Reports, Areas I Watch, Alerts ReceivedMy Reports List: Photo, Area, Date, Blockage Score, Risk, Status (Pending / Inspected / Cleared)My Watched Areas: Marian Road, Watt Market with Alert On/Off + Add Area to WatchMy Alerts: Flood warnings + Cleared notifications 

**Feature 6: Supabase Database Integration**
All reports save to Supabase reports table in real-timeAuthority Dashboard and My Dashboard read from same live dataPhoto storage in Supabase Storage

**Feature 7: Real Weather Integration**
Open-Meteo API with real latitude/longitude for each Calabar areaShows real precipitation for today + next 7 daysUses ECMWF model so it matches phone weather apps

**Feature 8: Flood Risk Calculator**
Formula: Total Risk = (Blockage x 40%) + (Rainfall x 30%) + (Past Floods x 20%) + (Social Posts x 10%)Risk Levels:0-39% = LOW - Safe For Now (Green)40-69% = MEDIUM - Watch Out, Clean Soon (Yellow)70-100% = HIGH - Flood Likely, Clear Now (Red)4. 

**AI Tools Used**
We used AI tools for building, coding, and analysis.

AI Tool & What We Used It For
1. **Lovable AI**: Main app builder. Generated the full React + Vite + Tailwind frontend, all 5 pages, UI design, navigation, and Supabase connection. All prompts and iterations were done in Lovable.
2. **Google Gemini 2.0 Flash**: Image analysis. Analyses uploaded drainage photos to detect blockage type (plastic, sand, leaves, silt, collapsed) and gives Blockage Score 0-100%. Called via Supabase Edge Function analyse-drainage so API key stays secure.
**3. Supabase AI / Edge Functions:** Backend logic. Edge Functions analyse-drainage and get-weather handle Gemini API calls and Open-Meteo API calls securely.
4. **Open-Meteo API**: Not AI, but weather data source. Provides real rainfall forecast using ECMWF weather model.

Tech Stack
Frontend: React + Vite + Tailwind CSS
Backend / Database: Supabase (PostgreSQL)
Storage: Supabase Storage
AI: Google Gemini 2.0 Flash
Weather: Open-Meteo API (ECMWF Model)
Builder: Lovable AI

Built by Okike Chukwudi

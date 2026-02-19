Serenity AI: Voice-First Elder Care
A lightweight, empathetic AI companion built to bridge the gap between complex technology and elderly accessibility. Powered by Google Gemini via AI Studio.

Component,Technology
Brain -- Gemini 1.5 Flash (Google AI Studio)
Voice Input -- Web Speech API / MediaDevices Interface
UI/UX -- High-Contrast CSS for Visual Impairment
Logic -- JSON-based Routine Management

Key Functionalities
Active Listening: Uses real-time microphone streaming to allow users to "just talk" without needing to type.
Routine-Aware Context: The AI is aware of the Today's Routine state (e.g., it knows if you've taken your 8:00 AM meds).
Visual Strike-throughs: Completed tasks are visually updated to reduce cognitive load and "memory fatigue."
Safety First: Includes a persistent Emergency Contact trigger for immediate assistance.

Project Structure
├── assets/          # UI Icons and Avatars
├── components/      # Medication Cards & Chat Overlay
├── utils/           # Google AI Studio API Integration
└── constants/       # User Routine Schedules

<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/11U1T65yp0bZqb7lbE-G-B1FgpCfjEJSb

## Run Locally

**Prerequisites:**  Node.js

<img width="808" height="707" alt="image" src="https://github.com/user-attachments/assets/837290e9-9fa9-4a35-86d9-703c67a87b6e" />
<img width="808" height="693" alt="image" src="https://github.com/user-attachments/assets/823cc4f1-0da2-4f4e-8033-17232a4c0575" />
<img width="877" height="747" alt="image" src="https://github.com/user-attachments/assets/ac98a09d-3092-4371-ae2d-bd1588733fde" />





1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`

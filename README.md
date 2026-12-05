# RailEasy: Train Ticket Booking Demo System

Live demo: https://akash991833.github.io/train-ticket-booking-demo-system/

A demo of a smart train ticket booking flow. Not connected to IRCTC, no real tickets, no real payment. All trains, fares and passengers are sample data.

## Flow
Journey > Train > Passengers (Master List) > Review & fare > Payment QR > Ticket (PNR, coach/berth)

## Features
- Smart Booking: one click fills the journey, picks the best train, adds Master List names and goes straight to the payment QR
- Master List: add, edit, delete passengers with berth and food preference
- Class, quota (General, Tatkal, Ladies, Senior), availability (AVL / RAC / WL), fare breakup with GST
- Payment screen with UPI QR and 5-minute session timer (simulated)
- Printable demo ticket with QR, booking history, dark/light mode, mobile friendly

## Stack
Plain HTML, CSS and JavaScript. QR by qrcode-generator (MIT). Data saved in browser localStorage. Hosted free on GitHub Pages.

## Run
Open index.html in any browser.

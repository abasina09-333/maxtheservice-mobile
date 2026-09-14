# MaxTheService Mobile App (React Native / Expo)

A cross-platform mobile application for **MaxTheService** (https://www.maxtheservice.com), providing an integrated mobile Point of Sale (POS), Inventory & Catalog browser, Executive Dashboard, Field Order Booking, and Till Shift management.

---

## Key Features

- **Multi-Tenant Authentication**: Connects directly with Spring Security session cookies (JSESSIONID) on https://www.maxtheservice.com.
- **Executive Dashboard**: Real-time business KPIs (Monthly revenue, sales count, catalog items, registered customers) and monthly sales performance charts.
- **Mobile POS & Camera Barcode Scanner**: Search products, scan barcodes live using your phone's camera (expo-camera), add items to cart, apply discounts, and process sales.
- **Checkout & Payments**: Supports Cash, Card, and Customer Credit payment modes.
- **Inventory & Catalog**: Searchable product directory with category filtering tabs and real-time stock levels.
- **Till & Cash Drawer Shift Operations**: Open shift with starting float, track live shift status, and close shift with Z-report cash reconciliation.
- **Order Tracking & Field Booking**: Track order status and book customer orders in the field.

---

## Getting Started

### 1. Install Dependencies
`ash
npm install
`

### 2. Run the Development Server
`ash
npx expo start
`
- Scan the QR code using the **Expo Go** app on your Android or iOS phone.
- Press w to open in a web browser.

---

## Building Android Standalone APK

The project is pre-configured with **EAS Build** for generating standalone .apk files:

`ash
npm run build:apk
`
*(or 
px eas build -p android --profile preview)*

This builds the native .apk in the cloud and provides a direct download link and QR code to install on any Android phone.

---

## Technology Stack

- **Framework**: React Native (Expo SDK 52, TypeScript)
- **Navigation**: React Navigation (Bottom Tabs + Native Stack)
- **State Management**: Zustand
- **Hardware Integration**: Expo Camera (Barcode Scanner)
- **HTTP Client**: Axios & Fetch with Cookie Jar / Session interceptor
- **Design System**: MaxTheService brand palette (#1565C0, #0D2353)

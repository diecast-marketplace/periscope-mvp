# Application Blueprint

## Overview

This repository contains two separate applications:

1.  **Web Application:** A React-based web app for viewing and managing trip data.
2.  **Mobile Application:** A React Native (Expo) mobile app for recording trips.

This blueprint will focus on the **Web Application**.

## Web Application Blueprint

### Overview

This web application will serve as a companion to the Periscope mobile app. It will allow users to log in, view their recorded trips, and manage their account settings. The application will be built using React and will feature a modern, responsive design.

### Implemented Features & Design

#### 1. **User Authentication**

-   **Firebase Auth:** User authentication will be handled by Firebase Authentication, allowing users to sign up and log in with an email and password.
-   **Protected Routes:** The main application screens (Dashboard, Trips, Settings) will be protected. Unauthenticated users will be presented with Login and Sign Up screens.
-   **Persistent Login:** User sessions will be persisted, so they don't have to log in every time they visit the web app.
-   **Logout:** A logout button will be available in the navigation bar.

#### 2. **Data Display**

-   **Firestore:** Trip metadata (start/end times, route coordinates, user ID) will be fetched from the "trips" collection in Firestore.
-   **Dashboard:** A dashboard will provide an overview of the user's recent activity.
-   **Trips Screen:**
    -   Lists all of a user's previously recorded trips with incidents in a card-based layout.
    -   Selecting a trip will open a detail view with:
        -   A **MapView** to display the recorded route.
        -   A **Video player** to play back the recorded incident video.

#### 3. **User Interface & Experience**

-   **Component Library:** The UI will be built using a modern React component library like Material-UI or a similar library to ensure a consistent and polished look and feel.
-   **Responsive Design:** The application will be fully responsive and accessible on all screen sizes, from mobile devices to desktops.
-   **Navigation:** A clear and intuitive navigation bar will be present on all screens, allowing users to easily switch between the Dashboard, Trips, and Settings pages.

#### 4. **User Profile and Settings**

-   **Settings Screen:**
    -   **Change Password:** Users will be able to update their password.
    -   **Delete Account:** Users will be able to permanently delete their account.

### Current Task: Implement User Authentication

#### 1. **Initial Setup**

-   The project has been restructured into two separate directories: `web` and `mobile`.
-   All web-related files have been moved into the `web` directory.
-   All mobile-related files have been moved into the `mobile` directory.
-   Removed boilerplate code from `App.jsx` and `index.css`
-   Installed `react-router-dom`

#### 2. **Next Steps**

-   Create the `LoginPage`, `SignUpPage`, and `HomePage` components.
-   Set up the basic routes in `App.jsx`.
-   Integrate the `LoginPage` and `SignUpPage` with Firebase Authentication.
-   Implement protected routes to restrict access to authenticated users.
-   Add a logout button to the navigation bar.

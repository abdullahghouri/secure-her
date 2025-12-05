# Women-Safety Mobile App - Design Guidelines

## Architecture Decisions

### Authentication
**Auth Required** - The app needs user accounts for:
- Syncing emergency contacts across devices
- Community channel participation
- Personal profile management

**Implementation:**
- Use SSO (Apple Sign-In for iOS, Google Sign-In for Android)
- Include email/password fallback for accessibility
- Mock auth flow in prototype using local state
- Login screen with privacy policy & terms links
- Profile screen includes Log Out (with confirmation) and Delete Account (nested under Settings > Account > Delete with double confirmation)

### Navigation
**Tab Navigation** (5 tabs) - Core architecture:
- **Home** (Emergency/Dashboard)
- **Channels** (Community)
- **SOS** (CENTER - Floating Action Button with distinctive pink accent)
- **Tips** (Safety Resources)
- **Profile** (User Settings)

The SOS action is positioned as a floating button to emphasize its critical importance and enable one-tap emergency access from any screen.

---

## Screen Specifications

### 1. Login/Register Screen
- **Purpose:** Secure authentication entry point
- **Layout:**
  - Custom header with app logo/title
  - Main content: scrollable form
  - SSO buttons (Apple/Google) at top
  - Divider with "or"
  - Email/password fields
  - Privacy policy & terms links at bottom
- **Components:** Text inputs, SSO buttons, links
- **Safe area:** top: insets.top + Spacing.xl, bottom: insets.bottom + Spacing.xl

### 2. Home (Dashboard) Screen
- **Purpose:** Quick emergency access and status overview
- **Layout:**
  - Transparent header with greeting and notification icon (right)
  - Scrollable main content:
    - Live location card (GPS coordinates, "Tracking Active" badge)
    - Emergency contacts quick-access (3-4 avatars with names)
    - Recent activity feed
  - Floating SOS button (large, bottom-right, pink accent with subtle shadow)
- **Components:** Status cards, avatar list, activity feed, floating button
- **Safe area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xxl

### 3. Channels (Community) Screen
- **Purpose:** Access women-only group discussions
- **Layout:**
  - Default header with "Channels" title, search icon (right)
  - List of channel cards (topic name, last message preview, unread count badge)
  - Pull-to-refresh enabled
- **Components:** Searchable list, cards with badges
- **Safe area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 4. Channel Detail Screen
- **Purpose:** Group chat interface
- **Layout:**
  - Default header with back button (left), channel name (center), info icon (right)
  - Scrollable message list (inverted)
  - Fixed message input bar at bottom (text field + send button)
- **Components:** Chat bubbles, input field, send button
- **Safe area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 5. Tips (Safety Resources) Screen
- **Purpose:** Browse categorized safety guides
- **Layout:**
  - Default header with "Safety Tips" title, search icon (right)
  - Grid or list of category cards (icon, title, subtitle)
  - Categories: Travel Safety, Digital Security, Self-Defense, Emergency Prep
- **Components:** Category cards, search functionality
- **Safe area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 6. Tip Detail Screen
- **Purpose:** Read safety guide content
- **Layout:**
  - Default header with back button (left), bookmark icon (right)
  - Scrollable article with typography hierarchy
  - Share button at bottom
- **Components:** Rich text, images, share button
- **Safe area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 7. Support (Emergency Services) Screen
- **Purpose:** Find nearby help resources
- **Layout:**
  - Default header with "Nearby Support" title, filter icon (right)
  - List of support locations (name, type, distance, call button)
  - Categories: Hospitals, Police Stations, Safe Spaces, Counseling Centers
- **Components:** Filterable list, call-to-action buttons
- **Safe area:** top: Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 8. Profile Screen
- **Purpose:** Manage user settings and emergency contacts
- **Layout:**
  - Transparent header with settings icon (right)
  - Scrollable content:
    - User avatar (customizable from 3 preset options) + display name
    - Emergency contacts section (add/edit/remove trusted contacts)
    - App preferences (notifications, location sharing)
    - Account settings (nested)
- **Components:** Avatar picker, contact list, toggle switches, navigation links
- **Safe area:** top: headerHeight + Spacing.xl, bottom: tabBarHeight + Spacing.xl

### 9. SOS Alert Modal
- **Purpose:** Confirm and send emergency alert
- **Layout:**
  - Full-screen native modal
  - Large "SENDING ALERT" text with countdown (3-2-1)
  - Cancel button (top-left)
  - Location preview map
  - List of contacts receiving alert
- **Components:** Countdown timer, map preview, contact avatars
- **Interaction:** Haptic feedback on trigger, auto-dismiss after send

---

## Design System

### Color Palette
- **Primary:** #FF69B4 (Hot Pink) - SOS button, primary actions
- **Primary Light:** #FFB6D9 - Hover states, highlights
- **Primary Dark:** #D4568F - Pressed states
- **Background:** #FFF5F9 (Light Pink Tint) - Main background
- **Surface:** #FFFFFF - Cards, containers
- **Text Primary:** #2D2D2D - Body text
- **Text Secondary:** #757575 - Subtitles, metadata
- **Success:** #4CAF50 - Tracking active, confirmations
- **Error:** #F44336 - Alerts, warnings
- **Border:** #F0E0E8 - Dividers, card borders

### Typography
- **Headings:** System Bold (SF Pro for iOS, Roboto for Android)
  - H1: 28px, Bold
  - H2: 22px, Bold
  - H3: 18px, Semibold
- **Body:** System Regular
  - Body: 16px, Regular
  - Caption: 14px, Regular
  - Small: 12px, Regular

### Visual Design
- **Icons:** Feather icons from @expo/vector-icons
  - Use for navigation, actions, and status indicators
  - NO emojis
- **SOS Floating Button:**
  - Size: 64x64px
  - Position: bottom-right, 20px from edges
  - Shadow: shadowOffset (width: 0, height: 2), shadowOpacity: 0.10, shadowRadius: 2
  - Haptic feedback on press (heavy impact)
- **Touchable Feedback:** All buttons show visual feedback (opacity 0.7 or scale 0.98) when pressed
- **Card Style:** 
  - Border radius: 12px
  - Background: Surface white
  - Border: 1px solid Border color
  - NO drop shadows except for floating elements
- **Avatars:** Generate 3 preset avatar options with soft, friendly illustrations in pink/purple tones matching the safety/support theme

### Critical Assets
1. **User Avatars (3 variations):** Friendly, abstract female silhouettes in gradient pink/purple
2. **SOS Icon:** Custom bold exclamation mark or emergency symbol
3. **Location Pin Icon:** Custom pink map marker
4. **Category Icons (4):** Travel, Digital, Self-Defense, Emergency (minimal line style)

### Accessibility
- Minimum touch target: 44x44px
- Color contrast ratio: 4.5:1 for text
- Support Dynamic Type (iOS) / Font Scaling (Android)
- Haptic feedback for critical actions (SOS trigger)
- VoiceOver/TalkBack labels on all interactive elements
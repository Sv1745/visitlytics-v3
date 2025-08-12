# **App Name**: Visitlytics

## Core Features:

- Authentication: User authentication with Firebase (email/password, Google).
- Dashboard: Dashboard displaying key performance indicators (KPIs) such as total companies, customers, visits, and requirements. Follow-up analysis showing overdue, today, upcoming, and scheduled items. Visual representations like company type distribution (bar chart) and visit action distribution (pie chart). Toast reminders for pending follow-ups.
- Data Management: Comprehensive management of companies (list, search, add/edit/delete, bulk CSV upload), customers (CRUD with validations), visits (CRUD with status management and filtering), and requirements (CRUD with equipment type management).
- Calendar View: Interactive calendar view displaying visits with next follow-up dates, allowing users to visualize their schedules.
- Report Generation: Generation of reports based on customizable filters such as date range, company, customer, company type, and action type, with options to export in CSV and PDF formats.
- AI-Suggested Actions: AI-powered suggestions for next actions based on visit history and customer data; this is accomplished via an LLM as a tool to assess various possible actions and rank them by predicted likelihood of success.
- Theming: Ability to switch between light and dark themes, with the selected preference persisted in local storage.

## Style Guidelines:

- Primary color: HSL(210, 60%, 50%) - A professional blue tone (#478EFF) for trustworthiness and stability.
- Background color: HSL(210, 20%, 97%) - A light off-white (#F2F6FF) to ensure readability and reduce eye strain.
- Accent color: HSL(180, 50%, 50%) - A teal accent (#4DD0E1) for interactive elements and key actions, adding a touch of vibrancy without overwhelming the design.
- Font pairing: 'Inter' (sans-serif) for both headlines and body text, ensuring a clean, modern, and readable experience. No code font specified.
- Lucide icons will provide a consistent and clear visual language throughout the application.
- Consistent use of spacing and alignment to create a clean and organized interface.
- Subtle animations for transitions and feedback to enhance user experience without being distracting.
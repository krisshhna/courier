# Courier Management System – NestJS Backend

## Prerequisites

Make sure the following software versions are installed:

- **Node.js:** `22.22.3`
- **npm:** `11.21.1`
- **MongoDB:** Ensure the MongoDB server is running and accessible.

Verify your installed versions:

```bash
node -v
npm -v
```

## Backend Installation and Setup

### Step 1: Navigate to the NestJS project directory

Open your terminal and navigate to the NestJS project root directory (the directory containing `package.json`).

### Step 2: Install dependencies

Run the following command to install all required packages:

```bash
npm install
```

Wait until the installation is completed successfully.

### Step 3: Configure environment variables

Configure the required environment variables, including the MongoDB connection string and other application settings.

Ensure your `.env` file is configured correctly before starting the application

### Step 4: Start the NestJS development server

Execute:

npm run start:dev

create a database name with courier
create a .env file and add this information 
PORT=6789
DBPORT='mongodb://localhost:27017/courier'
JWTSECRET='krishnayera'

The NestJS application will start in development mode.

Once the server starts successfully, the backend API is ready to use.

### Step 5: Create a Courier Partner

Before creating orders, you must register at least one courier partner.

Open:

http://localhost:5173/partner-add

Enter the required partner details and save the record.

The courier partner will be created successfully and will be available for order processing.

### Step 6: Create a Single Order

Navigate to the Order section using the application navigation menu.

Select New Order to create an individual order.

Enter the required order details, select the courier partner, and submit the form.

### Step 7: Create Bulk Orders

Open the Order page:

http://localhost:5173/order

Click the Add Bulk Record button to add multiple orders in a single operation.

Enter the required records and submit them for bulk processing.

### Step 8: Track Orders

To view order tracking information, open:

http://localhost:5173/tracking

This page allows you to view the tracking details and shipment status of created orders
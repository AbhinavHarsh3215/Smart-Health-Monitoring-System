# 🩺 Smart Health Monitoring System (IoT + Blockchain)

A **real-time IoT and Blockchain-powered health monitoring system** that tracks patient vitals (Heart Rate, SpO₂, and Temperature), ensures **secure and immutable medical data storage**, and triggers **instant WhatsApp alerts** during critical health events.  
This project integrates **IoT simulation**, **Ethereum blockchain**, and a **live dashboard** for a complete smart healthcare monitoring ecosystem.

---

## 🚀 Features

- ⛓️ **Blockchain Integration:** Stores patient vitals immutably using Ethereum smart contracts.
- 📡 **IoT Data Simulation:** Continuously generates live patient vitals and streams them to the backend.
- 📊 **Real-Time Dashboard:** Displays dynamically updating health graphs via Chart.js.
- 💬 **WhatsApp Alerts:** Automatically sends Twilio-powered WhatsApp notifications for critical vitals.
- 🔐 **Secure & Transparent:** Every data entry is timestamped, verified, and recorded on-chain.

---







1. Start the blokchain first
    cd contract
    npx hardhat compile
    npx hardhat node


    //this will generate an address
   npx hardhat run scripts/deploy.js --network localhost
   this address need to be put on backend as CONTRACT_ADDRESS

    
3. Start the backend
  node server.js

4. Start the simulator
  node simulator.js
  
5. Start the frontend to see the results at 
    http://localhost:3000/dashboard/

   using 
   serve -l 5000

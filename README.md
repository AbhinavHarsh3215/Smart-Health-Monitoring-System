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

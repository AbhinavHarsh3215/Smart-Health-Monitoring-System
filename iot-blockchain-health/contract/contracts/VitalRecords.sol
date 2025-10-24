// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract VitalRecords {
    struct Vital {
        string patientId;
        uint256 heartRate;
        uint256 spo2;
        uint256 temperature; // store as integer: temperature * 10
        uint256 timestamp;
    }

    mapping(string => Vital[]) public vitals;

    event VitalStored(string patientId, uint256 heartRate, uint256 spo2, uint256 temperature, uint256 timestamp);

    function storeVital(
        string memory patientId,
        uint256 heartRate,
        uint256 spo2,
        uint256 temperature
    ) public {
        Vital memory newVital = Vital(patientId, heartRate, spo2, temperature, block.timestamp);
        vitals[patientId].push(newVital);
        emit VitalStored(patientId, heartRate, spo2, temperature, block.timestamp);
    }

    function getVitals(string memory patientId) public view returns (Vital[] memory) {
        return vitals[patientId];
    }
}




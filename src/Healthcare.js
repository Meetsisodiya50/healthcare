import React, { useState, useEffect } from "react";
import { ethers } from "ethers";

const Healthcare = () => {
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [account, setAccount] = useState(null);
    const [isOwner, setIsOwner] = useState(false);
    const [patientID, setPatientID] = useState("");
    const [diagnosis, setDiagnosis] = useState("");
    const [treatment, setTreatment] = useState("");
    const [patientRecords, setPatientRecords] = useState([]);

    const [providerAddress, setProviderAddress] = useState("");

    const contractAddress = "0xc4fa50c29f2a0e02184111a8ddb2f7970e640a21";

    const contractABI = [
        {
            "inputs": [],
            "stateMutability": "nonpayable",
            "type": "constructor"
        },
        {
            "inputs": [
                {
                    "internalType": "uint256",
                    "name": "patientID",
                    "type": "uint256"
                },
                {
                    "internalType": "string",
                    "name": "patientName",
                    "type": "string"
                },
                {
                    "internalType": "string",
                    "name": "diagnosis",
                    "type": "string"
                },
                {
                    "internalType": "string",
                    "name": "treatment",
                    "type": "string"
                }
            ],
            "name": "addRecord",
            "outputs": [],
            "stateMutability": "nonpayable",
            "type": "function"
        },
        {
            "inputs": [
                {
                    "internalType": "address",
                    "name": "provider",
                    "type": "address"
                }
            ],
            "name": "authorizeProvider",
            "outputs": [],
            "stateMutability": "nonpayable",
            "type": "function"
        },
        {
            "inputs": [],
            "name": "getOwner",
            "outputs": [
                {
                    "internalType": "address",
                    "name": "",
                    "type": "address"
                }
            ],
            "stateMutability": "view",
            "type": "function"
        },
        {
            "inputs": [
                {
                    "internalType": "uint256",
                    "name": "patientID",
                    "type": "uint256"
                }
            ],
            "name": "getPatientRecords",
            "outputs": [
                {
                    "components": [
                        {
                            "internalType": "uint256",
                            "name": "recordID",
                            "type": "uint256"
                        },
                        {
                            "internalType": "string",
                            "name": "patientName",
                            "type": "string"
                        },
                        {
                            "internalType": "string",
                            "name": "diagnosis",
                            "type": "string"
                        },
                        {
                            "internalType": "string",
                            "name": "treatment",
                            "type": "string"
                        },
                        {
                            "internalType": "uint256",
                            "name": "timestamp",
                            "type": "uint256"
                        }
                    ],
                    "internalType": "struct HealthcareRecords.Record[]",
                    "name": "",
                    "type": "tuple[]"
                }
            ],
            "stateMutability": "view",
            "type": "function"
        }
    ];

    useEffect(() => {
        const connectWallet = async () => {
            try {
                if (!window.ethereum) {
                    console.error("Ethereum wallet not detected. Install MetaMask.");
                    return;
                }

                // Connect to Ethereum wallet
                const providerInstance = new ethers.providers.Web3Provider(window.ethereum);
                await providerInstance.send("eth_requestAccounts", []);
                const signerInstance = providerInstance.getSigner();
                const accountAddress = await signerInstance.getAddress();

                // Update state
                setProvider(providerInstance);
                setSigner(signerInstance);
                setAccount(accountAddress);

                // Initialize contract with signer
                const contractInstance = new ethers.Contract(contractAddress, contractABI, signerInstance);
                setContract(contractInstance);

                // Check if the connected account is the owner
                const ownerAddress = await contractInstance.getOwner();
                setIsOwner(accountAddress.toLowerCase() === ownerAddress.toLowerCase());

                console.log("Connected account:", accountAddress);
            } catch (error) {
                console.error("Error connecting to the wallet: ", error);
            }
        };

        connectWallet();
    }, []);

    const fetchPatientRecords = async () => {
        try {
            const records = await contract.getPatientRecords(patientID);
            console.log(records);
            setPatientRecords(records);

        } catch (error) {
            console.error("Error fetching patient records: ", error);
        }
    }

    const addRecord = async () => {
        try {
            const tx = await contract.addRecord(patientID, "Alice", diagnosis, treatment);
            await tx.wait();
            fetchPatientRecords();
            await tx.wait();
            alert(Provider ${providerAddress} authorized successfully.);

        } catch (error) {
            console.error("Error adding patient record: ", error);
        }
    }

    const authorizeProvider = async () => {
        if (isOwner) {
        try {
            const tx = await contract.authorizeProvider(providerAddress);
            await tx.wait();
            alert(Provider ${providerAddress} authorized successfully.);

        } catch (error) {
            console.error("Only the contract owner can authorize different providers.");
        }
    } else {
        alert("Only the contract owner can call this function.");
    } 
}

    return (
        <div className="container">
            <h1 className="title">Healthcare Application</h1>
            {account ? (
                <p className="account-info">Connected Account: {account}</p>
            ) : (
                <p className="account-info">No wallet connected</p>
            )}
            {isOwner && <p className="owner-info">You are the contract owner</p>}

        <div className="form-section">
            <h2>Fetch Patient Record</h2>
            <input className='input-field' type="text" placeholder='Enter Patient ID' value={patientID} onChange={(e) => setPatientID(e.target.value)}/>
            <button className='action-button' onClick={fetchPatientRecords}>Fetch Records</button>
        </div>

        <div className="form-section">
            <h2>Add Patient Record</h2>
            <input className='input-field' type="text" placeholder='Diagnosis' value={diagnosis} onChange={(e) => setDiagnosis(e.target.value)}/>
            <input className='input-field' type="text" placeholder='Treatment' value={treatment} onChange={(e) => setTreatment(e.target.value)}/>
            <button className='action-button' onClick={addRecord}>Add Records</button>
        </div>

        <div className="form-section">
            <h2>Authorize Healthcare Provider</h2>
            <input className='input-field' type="text" placeholder='Provider Address' value = {providerAddress} onChange={(e) => setProviderAddress(e.target.value)}/>
            <button className='action-button' onClick={authorizeProvider}>Authorize Provider</button>
        </div>
        
        <div className="records-section">
            <h2>Patient Records</h2>
            {patientRecords.map((record, index) => (
                <div key={index}>
                    <p>Record ID: {record.recordID.toNumber()}</p>
                    <p>Diagnosis: {record.diagnosis}</p>
                    <p>Treatment: {record.treatment}</p>
                    <p>Timestamp: {new Date(record.timestamp.toNumber() * 1000).toLocaleString()}</p>
                </div>
            ))}
        </div>

        </div>
    );
};

export default Healthcare;
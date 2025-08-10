// Web3 provider configuration for NexusChain
const NEXUSCHAIN_TESTNET = {
    chainId: '3940',
    chainName: 'Nexus Testnet',
    nativeCurrency: {
        name: 'Nexus',
        symbol: 'NEX',
        decimals: 18
    },
    rpcUrls: ['https://nexus-testnet.g.alchemy.com/public'],
    blockExplorerUrls: ['https://testnet3.explorer.nexus.xyz/']
};

async function configureWeb3() {
    if (window.ethereum) {
        try {
            // Request account access
            await window.ethereum.request({ method: 'eth_requestAccounts' });
            
            // Check if already connected to NexusChain
            const chainId = await window.ethereum.request({ method: 'eth_chainId' });
            
            if (chainId !== NEXUSCHAIN_TESTNET.chainId) {
                try {
                    await window.ethereum.request({
                        method: 'wallet_switchEthereumChain',
                        params: [{ chainId: NEXUSCHAIN_TESTNET.chainId }],
                    });
                } catch (switchError) {
                    // This error code indicates that the chain has not been added to MetaMask
                    if (switchError.code === 4902) {
                        await window.ethereum.request({
                            method: 'wallet_addEthereumChain',
                            params: [NEXUSCHAIN_TESTNET],
                        });
                    } else {
                        throw switchError;
                    }
                }
            }
            
            return new Web3(window.ethereum);
        } catch (error) {
            console.error('User denied account access or connection failed', error);
            throw error;
        }
    } else {
        alert('Please install MetaMask or another EVM-compatible wallet!');
        throw new Error('No Ethereum provider found');
    }
}

function addLog(message) {
    const logs = document.getElementById('logs');
    const logEntry = document.createElement('div');
    logEntry.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
    logs.appendChild(logEntry);
    logs.scrollTop = logs.scrollHeight;
}

function updateStatus(status) {
    const statusElement = document.getElementById('gameStatus');
    statusElement.textContent = status;
    
    // Update badge color based on status
    statusElement.className = 'badge ';
    if (status.includes('Waiting')) {
        statusElement.className += 'bg-warning text-dark';
    } else if (status.includes('Started')) {
        statusElement.className += 'bg-danger text-white';
    } else if (status.includes('Won')) {
        statusElement.className += 'bg-success text-white';
    } else {
        statusElement.className += 'bg-secondary text-white';
    }
}



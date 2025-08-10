let web3;
let contract;
let accounts = [];
let contractAddress = '0x7853bBF78132abA68677479Cbea2fFA77653F68B'; 

const BATTLE_STATES = {
    0: 'Waiting for Players',
    1: 'Battle Started!',
    2: 'Player 1 Won!',
    3: 'Player 2 Won!'
};

async function initApp() {
    document.getElementById('connectWallet').addEventListener('click', connectWallet);
    document.getElementById('joinGame').addEventListener('click', joinGame);
    document.getElementById('attackBtn').addEventListener('click', attack);
    document.getElementById('refreshBtn').addEventListener('click', refreshBattleState);
    
    try {
        web3 = await configureWeb3();
        addLog('Web3 initialized successfully');
        
        // Load contract ABI (you need to update the contractAddress after deployment)
        const response = await fetch('[
	{
		"inputs": [],
		"name": "attack",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"inputs": [],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "attacker",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "damage",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "remainingHealth",
				"type": "uint256"
			}
		],
		"name": "AttackResult",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "winner",
				"type": "address"
			}
		],
		"name": "BattleEnded",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "joinGame",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "player",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "gameId",
				"type": "uint256"
			}
		],
		"name": "PlayerJoined",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "battleState",
		"outputs": [
			{
				"internalType": "enum BattleGame.BattleState",
				"name": "",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "gameId",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "getBattleState",
		"outputs": [
			{
				"internalType": "address",
				"name": "p1",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "p1Health",
				"type": "uint256"
			},
			{
				"internalType": "address",
				"name": "p2",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "p2Health",
				"type": "uint256"
			},
			{
				"internalType": "enum BattleGame.BattleState",
				"name": "state",
				"type": "uint8"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "player1",
		"outputs": [
			{
				"internalType": "address",
				"name": "playerAddress",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "health",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "strength",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "isReady",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "player2",
		"outputs": [
			{
				"internalType": "address",
				"name": "playerAddress",
				"type": "address"
			},
			{
				"internalType": "uint256",
				"name": "health",
				"type": "uint256"
			},
			{
				"internalType": "uint256",
				"name": "strength",
				"type": "uint256"
			},
			{
				"internalType": "bool",
				"name": "isReady",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	}
]');
        const abi = await response.json();
        
        // Update this with your deployed contract address
        contractAddress = '0x7853bBF78132abA68677479Cbea2fFA77653F68B'; 
        
        contract = new web3.eth.Contract(abi, contractAddress);
        addLog(`Contract loaded at address: ${contractAddress}`);
        
        // Setup event listeners
        setupEventListeners();
        
        // Check if wallet already connected
        accounts = await web3.eth.getAccounts();
        if (accounts.length > 0) {
            updateUI(true);
            addLog(`Connected with address: ${accounts[0]}`);
            await refreshBattleState();
        }
    } catch (error) {
        addLog(`Initialization error: ${error.message}`);
    }
}

async function connectWallet() {
    try {
        web3 = await configureWeb3();
        accounts = await web3.eth.getAccounts();
        addLog(`Connected with address: ${accounts[0]}`);
        updateUI(true);
        await refreshBattleState();
    } catch (error) {
        addLog(`Connection error: ${error.message}`);
    }
}

function updateUI(isConnected) {
    document.getElementById('connectWallet').disabled = isConnected;
    document.getElementById('joinGame').disabled = !isConnected;
    
    if (isConnected) {
        document.getElementById('connectWallet').textContent = `${accounts[0].substring(0, 6)}...${accounts[0].substring(38)}`;
    }
}

function setupEventListeners() {
    contract.events.PlayerJoined({}, (error, event) => {
        if (error) {
            addLog(`Event error: ${error.message}`);
            return;
        }
        addLog(`Player joined: ${event.returnValues.player}`);
        refreshBattleState();
    });

    contract.events.AttackResult({}, (error, event) => {
        if (error) {
            addLog(`Event error: ${error.message}`);
            return;
        }
        const attacker = event.returnValues.attacker;
        const damage = event.returnValues.damage;
        const remainingHealth = event.returnValues.remainingHealth;
        
        addLog(`Attack! ${attacker} dealt ${damage} damage. Health remaining: ${remainingHealth}`);
        refreshBattleState();
    });

    contract.events.BattleEnded({}, (error, event) => {
        if (error) {
            addLog(`Event error: ${error.message}`);
            return;
        }
        addLog(`Battle ended! Winner: ${event.returnValues.winner}`);
        refreshBattleState();
    });
}

async function joinGame() {
    try {
        addLog('Joining game...');
        await contract.methods.joinGame().send({ from: accounts[0] });
        addLog('Successfully joined the game');
    } catch (error) {
        addLog(`Join game error: ${error.message}`);
    }
}

async function attack() {
    try {
        addLog('Attacking...');
        await contract.methods.attack().send({ from: accounts[0] });
        addLog('Attack executed');
    } catch (error) {
        addLog(`Attack error: ${error.message}`);
    }
}

async function refreshBattleState() {
    try {
        const state = await contract.methods.getBattleState().call();
        updateStatus(BATTLE_STATES[state.state]);
        
        // Update player info
        document.getElementById('player1Address').textContent = 
            state.p1 === '0x0000000000000000000000000000000000000000' ? '-' : state.p1;
        document.getElementById('player2Address').textContent = 
            state.p2 === '0x0000000000000000000000000000000000000000' ? '-' : state.p2;
            
        document.getElementById('player1Health').textContent = state.p1Health;
        document.getElementById('player2Health').textContent = state.p2Health;
        
        document.getElementById('player1HealthBar').style.width = `${state.p1Health}%`;
        document.getElementById('player2HealthBar').style.width = `${state.p2Health}%`;
        
        // Enable/disable buttons based on game state
        const canJoin = state.state == '0' && 
                       (state.p1 !== accounts[0] && state.p2 !== accounts[0]);
        const canAttack = (state.state == '1') && 
                         ((state.p1 === accounts[0] && state.p1Health > 0) || 
                          (state.p2 === accounts[0] && state.p2Health > 0));
                          
        document.getElementById('joinGame').disabled = !canJoin;
        document.getElementById('attackBtn').disabled = !canAttack;
        
        addLog('Game state refreshed');
    } catch (error) {
        addLog(`Refresh error: ${error.message}`);
    }
}

// Initialize the app when the page loads
window.addEventListener('load', initApp);


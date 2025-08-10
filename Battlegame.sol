// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract BattleGame {
    struct Player {
        address playerAddress;
        uint256 health;
        uint256 strength;
        bool isReady;
    }

    enum BattleState { 
        WAITING_PLAYERS, 
        BATTLE_STARTED, 
        PLAYER1_WON, 
        PLAYER2_WON 
    }

    Player public player1;
    Player public player2;
    BattleState public battleState;
    uint256 public gameId;

    event PlayerJoined(address indexed player, uint256 gameId);
    event AttackResult(address indexed attacker, uint256 damage, uint256 remainingHealth);
    event BattleEnded(address indexed winner);

    constructor() {
        battleState = BattleState.WAITING_PLAYERS;
        gameId = block.timestamp;
    }

    function joinGame() external {
        require(battleState == BattleState.WAITING_PLAYERS, "Game already started");
        require(msg.sender != player1.playerAddress, "Already joined as player 1");

        if (player1.playerAddress == address(0)) {
            player1 = Player(msg.sender, 100, 15, true);
            emit PlayerJoined(msg.sender, gameId);
        } else if (player2.playerAddress == address(0)) {
            player2 = Player(msg.sender, 100, 15, true);
            battleState = BattleState.BATTLE_STARTED;
            emit PlayerJoined(msg.sender, gameId);
        } else {
            revert("Game is full");
        }
    }

    function attack() external {
        require(battleState == BattleState.BATTLE_STARTED, "Battle not started");
        require(msg.sender == player1.playerAddress || msg.sender == player2.playerAddress, "Not a player");

        bool isPlayer1Attacking = msg.sender == player1.playerAddress;
        Player storage attacker = isPlayer1Attacking ? player1 : player2;
        Player storage defender = isPlayer1Attacking ? player2 : player1;

        uint256 damage = attacker.strength;
        defender.health = defender.health > damage ? defender.health - damage : 0;

        emit AttackResult(msg.sender, damage, defender.health);

        if (defender.health == 0) {
            battleState = isPlayer1Attacking ? BattleState.PLAYER1_WON : BattleState.PLAYER2_WON;
            emit BattleEnded(msg.sender);
        }
    }

    function getBattleState() external view returns (
        address p1, 
        uint p1Health, 
        address p2, 
        uint p2Health, 
        BattleState state
    ) {
        return (
            player1.playerAddress,
            player1.health,
            player2.playerAddress,
            player2.health,
            battleState
        );
    }
}

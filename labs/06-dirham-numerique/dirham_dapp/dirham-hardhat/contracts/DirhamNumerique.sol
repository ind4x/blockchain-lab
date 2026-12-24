
// SPDX-License-Identifier: MIT
// Author: Youssef Fellah
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

contract DirhamNumerique is ERC20, Ownable {
    uint256 public constant TAUX = 10; // 1 ether = 10 eDH

    event Achat(address indexed client, uint256 prix, uint256 montant);

    // La Banque, qui déploie, devient propriétaire et reçoit 10 000 eDH.
    constructor() ERC20("Dirham numerique", "eDH") Ownable(msg.sender) {
        _mint(msg.sender, 10000 * 100);
    }

    // 1 eDH = 100 centimes
    function decimals() public pure override returns (uint8) {
        return 2;
    }

    // La Banque crée des eDH pour un client.
    function emettre(address client, uint256 montant) public onlyOwner {
        _mint(client, montant);
    }

    // Un client rend ses eDH : ils sont détruits.
    function detruire(uint256 montant) public {
        _burn(msg.sender, montant);
    }

    // Un client achète des eDH de la Banque avec des ether.
    function acheter() public payable {
        require(msg.value > 0, "Envoyer des ether");
        uint256 montant = (msg.value * TAUX * 100) / 1 ether;
        _transfer(owner(), msg.sender, montant);
        emit Achat(msg.sender, msg.value, montant);
    }

    // La Banque retire les ether des ventes.
    function retirer() public onlyOwner {
        (bool ok, ) = payable(owner()).call{value: address(this).balance}("");
        require(ok, "Retrait echoue");
    }
}

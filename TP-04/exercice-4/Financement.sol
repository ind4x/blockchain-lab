// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

contract Financement {
    address public porteur = msg.sender;
    uint256 public objectif;
    uint256 public echeance;
    uint256 public collecte;
    bool public retire;
    mapping(address => uint256) public contributions;

    constructor(uint256 objectifEnEther, uint256 dureeEnMinutes) {
        objectif = objectifEnEther * 1 ether;
        echeance = block.timestamp + (dureeEnMinutes * 1 minutes);
    }

    function contribuer() public payable {
        require(block.timestamp < echeance, "Campagne terminee");
        require(msg.value > 0, "Contribution nulle");

        contributions[msg.sender] += msg.value;
        collecte += msg.value;
    }

    function retirer() public {
        require(msg.sender == porteur, "Reserve au porteur");
        require(block.timestamp >= echeance, "Campagne en cours");
        require(collecte >= objectif, "Objectif non atteint");
        require(!retire, "Deja retire");

        retire = true;

        (bool ok, ) = porteur.call{value: address(this).balance}("");
        require(ok, "Echec de l'envoi");
    }

    function rembourser() public {
        require(block.timestamp >= echeance, "Campagne en cours");
        require(collecte < objectif, "Objectif atteint");
        require(contributions[msg.sender] > 0, "Rien a rembourser");

        uint256 montant = contributions[msg.sender];
        contributions[msg.sender] = 0;

        (bool ok, ) = msg.sender.call{value: montant}("");
        require(ok, "Remboursement echoue");
    }
}